import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NodeInspector } from '../components/sidebar/NodeInspector';
import { I18nProvider } from '../i18n';
import { parseProjectScript, serializeProjectScript } from '../engine/parser/projectScript';
import { createCustomNode } from '../model/builders';
import { createHistory, pushHistory, redoHistory, undoHistory } from '../model/history';
import { parseProjectFromJson, serializeProjectToJson } from '../model/projectStorage';
import { isCustomSceneNode, LessonScene, SceneNode } from '../model/scene';
import { layoutRegistry, sceneNodeRegistry, shapeRegistry } from '../plugins';
import { defineProps, filterVisibleFields, prop } from '../sdk/propSchema';
import { creationContext, positionActions } from '../studio/actions';
import { readInlineNodeText, resolveNodeSchemaBinding, writeInlineNodeText } from '../studio/nodeSchemas';
import { studioNodeUiRegistry } from '../studio/uiRegistry';

const project = parseProjectScript('=== scene ===\nlayout: flow-horizontal\n---\n[root#a] First\n[step#b] Second').project;
const scene = project.scenes[0];
const labels = {text:'Text',shape:'Shape',card:'Card',edge:'Arrow'};
function context(s: LessonScene, selected: string | null = null) {
  return creationContext(s, selected, layoutRegistry.getOrDefault(s.layoutMode),
    sceneNodeRegistry.list(), shapeRegistry.list(), labels, (_, name) => name);
}
const bind = (node: SceneNode) => resolveNodeSchemaBinding(node, {supportsGroups:false,topVertices:scene.nodes});
function visible(node: SceneNode) {
  const b = bind(node);
  return filterVisibleFields(b.fields,b.resolvedValues).map(f=>f.key);
}
function panel(node: SceneNode, stepOwner?: SceneNode) {
  return renderToStaticMarkup(createElement(I18nProvider, null,
    createElement(NodeInspector, {
      node, stepOwner, supportsGroups:false, shapeOptions:shapeRegistry.list(), topVertices:scene.nodes,
      onUpdateNode:()=>{}, onAddChildToGroup:()=>{},
    })));
}

describe('Studio creation and editing', () => {
  it('filters unsupported actions and explains temporarily unavailable actions', () => {
    const empty = context({...scene,nodes:[]}).actions;
    expect(empty.find(a=>a.id==='edge')?.unavailable).toBe('create.needPair');
    expect(empty.find(a=>a.id==='node:annotate')?.unavailable).toBe('create.needTarget');
    expect(context({...scene,layoutMode:'document'}).actions.some(a=>a.id==='edge')).toBe(false);
    expect(context(scene,'b').actions.find(a=>a.id==='edge')?.create()).toMatchObject({fromId:'b',toId:'a'});
    expect(positionActions(0,1)).toEqual({previous:false,next:false,deleteScene:false,transition:false});
    expect(positionActions(0,2).transition).toBe(true);
    expect(positionActions(1,2).transition).toBe(false);
  });

  it.each(['flow-horizontal','document'])('creates an unknown countdown through both surfaces in %s', layoutMode => {
    const schema = defineProps({
      heading: prop.string({default:'Timer',aliases:['captionText']}),
      showBar: prop.boolean({default:true}),
      tone: prop.string({default:'cyan',when:v=>v.showBar===true}),
      seconds: prop.number({default:30}),
    });
    const id='test-timer';
    sceneNodeRegistry.register({id,name:'Countdown',defaultName:'Internal',propFields:schema.fields,
      primaryTextKey:'heading',advancedKeys:['seconds'],defaultProps:{...schema.defaults,seconds:0}});
    try {
      const base = {...scene, layoutMode, nodes:[]};
      const codec = layoutRegistry.getOrDefault(layoutMode).textCodec!;
      const action = context(base).actions.find(a=>a.id==='node:'+id)!;
      const node = action.create();
      const text = codec.appendNode!('',base,node);
      const other = codec.parse(text,base).scene.nodes[0];
      expect(bind(other).resolvedValues).toEqual(bind(node).resolvedValues);
      expect(readInlineNodeText(node)).toBe('Timer');
      expect(panel(node)).toContain('<details');
      const renamed = writeInlineNodeText(node, '001');
      expect(renamed).toMatchObject({name:'Internal',props:{heading:'001',seconds:0}});
      const colored = bind(renamed).write(renamed,'tone','pink');
      const hidden = bind(colored).write(colored,'showBar',false);
      expect(visible(hidden)).not.toContain('tone');
      const history = pushHistory(createHistory(colored),hidden);
      expect(visible(undoHistory(history).present)).toContain('tone');
      expect(redoHistory(undoHistory(history)).present).toEqual(hidden);
      const original = {...project,scenes:[{...base,nodes:[hidden]}]};
      const copy = parseProjectFromJson(serializeProjectToJson(original)).project;
      const restored = parseProjectScript(serializeProjectScript(copy)).project.scenes[0].nodes[0];
      expect(restored).toMatchObject({props:{tone:'pink',showBar:false,heading:'001',seconds:0}});
      const shown = bind(restored).reset(restored,'showBar');
      expect(visible(shown)).toContain('tone');
      expect(bind(shown).resolvedValues.tone).toBe('pink');
      const alias = createCustomNode({id:'alias',kind:id,props:{captionText:'alias',future:'001'}});
      expect(readInlineNodeText(alias)).toBe('alias');
      const cleared = bind(alias).write(alias,'heading','');
      const reread = codec.parse(codec.serialize({...base,nodes:[cleared]}),base).scene.nodes[0];
      expect(isCustomSceneNode(reread) && reread.props).toEqual({heading:'',future:'001'});
      expect(bind(bind(reread).reset(reread,'heading')).resolvedValues.heading).toBe('Timer');
    } finally { sceneNodeRegistry.unregister(id); }
    expect(context(scene).actions.some(a=>a.id==='node:'+id)).toBe(false);
  });

  it.each(['flow-horizontal','document'])('keeps the selected annotation target in %s',layoutMode=>{
    const s = {...scene,layoutMode};
    const mark = context(s,'b').actions.find(a=>a.id==='node:annotate')!.create();
    expect(mark).toMatchObject({props:{target:'#b'}});
    const codec = layoutRegistry.getOrDefault(layoutMode).textCodec!;
    const inserted = codec.parse(codec.appendNode!(codec.serialize(s),s,mark),{...s,nodes:[]}).scene;
    expect(inserted.nodes.some(n=>n.id==='b')).toBe(true);
    expect(inserted.nodes.at(-1)).toMatchObject({props:{target:'#b'}});
    expect(panel(mark)).toContain('value="b" selected=""');
    const fresh = {...project,scenes:[{...s,nodes:[...s.nodes,mark]}]};
    const parsed=parseProjectScript(serializeProjectScript(fresh)).project.scenes[0];
    expect(parsed.nodes.some(n=>n.id==='b')).toBe(true);
    expect(parsed.nodes.at(-1)).toMatchObject({props:{target:'#b'}});
    expect(context(parsed).vertices.map(v=>v.id)).not.toContain(parsed.nodes.at(-1)!.id);
  });

  it('connects the selected node in a fresh graph parse',()=>{
    const codec = layoutRegistry.getOrDefault(scene.layoutMode).textCodec!;
    const edge = context(scene,'b').actions.find(a=>a.id==='edge')!.create();
    const script = codec.appendNode!(codec.serialize(scene),scene,edge);
    const parsed = codec.parse(script,{...scene,nodes:[]}).scene;
    expect(parsed.nodes,script).toHaveLength(3);
    expect(parsed.nodes[2],script).toMatchObject({type:'connector',fromId:parsed.nodes[1].id,toId:parsed.nodes[0].id});
  });

  it.each(['chart','code'])('uses the rendered name for an omitted %s title',kind=>{
    const node=createCustomNode({id:'c',name:'Imported',kind,props:{}});
    expect(readInlineNodeText(node)).toBe('Imported');
    expect(bind(node).resolvedValues.title).toBe('Imported');
  });

  it('supports targeted chart controls without replacing the inspector',()=>{
    studioNodeUiRegistry.register({id:'chart',fieldControls:{values:()=> createElement('span',null,'Data editor')}});
    try {
      const chart=createCustomNode({id:'c',name:'Private',kind:'chart',props:{title:'Revenue'}});
      expect(panel(chart)).toContain('Data editor');
      expect(panel(chart)).toContain('Revenue');
      expect(readInlineNodeText(chart)).toBe('Revenue');
      expect(writeInlineNodeText(chart,'Sales')).toMatchObject({name:'Private',props:{title:'Sales'}});
    } finally { studioNodeUiRegistry.unregister('chart'); }
  });

  it('hides inactive controls but preserves preset data',()=>{
    const node=createCustomNode({id:'w',kind:'wave',props:{type:'fourier',harmonics:5,amp:0.45}});
    const withFormula=bind(node).write(node,'fn','sin(x-t)');
    expect(visible(withFormula)).not.toContain('freq');
    expect(visible(withFormula)).toContain('domain');
    const preset=bind(withFormula).write(withFormula,'source','preset');
    expect(visible(preset)).not.toContain('fn');
    expect(visible(preset)).toContain('harmonics');
    const formula=bind(preset).write(preset,'source','formula');
    expect(bind(formula).resolvedValues.fn).toBe('sin(x-t)');
    expect(visible(formula)).not.toContain('amp');
    const reset=bind(withFormula).reset(withFormula,'fn');
    expect(visible(reset)).toContain('harmonics');
    expect(bind(reset).resolvedValues).toMatchObject({harmonics:5,amp:0.45});
    const data=bind(node).write(node,'values','1,2,3');
    expect(visible(data)).not.toContain('amp');
  });

  it('does not infer editors from raw props',()=>{
    const node=createCustomNode({kind:'unknown',id:'u',props:{privateKey:'001'}});
    expect(panel(node)).not.toContain('privateKey');
    expect(readInlineNodeText(node)).toBeNull();
    expect(writeInlineNodeText(node,'other')).toBe(node);
  });
});

it('shows sketch dimensions and the owning step pause without hiding plugin data', () => {
  const { project } = parseProjectScript('=== scene ===\nlayout: storyboard\n---\n[group#g] Items {pause: 2100}\n  [node:sketch#leaf] Ink {w: 152, h: 139, futureKey: 7}');
  const group = project.scenes[0].nodes[0];
  if (group.type !== 'group') throw Error('Missing group');
  const item = group.children[0];
  const html = panel(item, group);
  expect(html).toContain('Group pause (ms)');
  expect(html).toContain('value="2100"');
  expect(html).toContain('aria-label="W"');
  expect(html).not.toContain('<details');
  expect(bind(item).write(item, 'width', 160)).toMatchObject({props:{width:160, futureKey:7}});
});
