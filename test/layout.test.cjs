const{test}=require('node:test'),assert=require('node:assert/strict');const{petSize,computeLayout,appearance}=require('../src/layout.cjs');
const area={x:0,y:0,width:1280,height:800},pet={x:1058,y:546,...petSize(.8)};
function inside(rect,a){assert.ok(rect.x>=a.x);assert.ok(rect.y>=a.y);assert.ok(rect.x+rect.width<=a.x+a.width);assert.ok(rect.y+rect.height<=a.y+a.height);}
test('default conversation is beside the smaller pet and collapse keeps its location',()=>{const open=computeLayout({pet,area,expanded:true});assert.ok(open.panel.x+open.panel.width<=open.pet.x);assert.equal(open.pet.x,pet.x);assert.equal(open.pet.y,pet.y);const closed=computeLayout({pet:open.pet,area,expanded:false});assert.deepEqual(closed.pet,open.pet);assert.deepEqual(closed.bounds,open.pet);assert.ok(petSize(.8).height<petSize(1).height);});
test('right-side option repositions the group so both remain on screen',()=>{const view=computeLayout({pet,area,expanded:true,position:'right'});assert.ok(view.panel.x>=view.pet.x+view.pet.width);inside(view.bounds,area);});
test('moving a free conversation never moves the mascot',()=>{const view=computeLayout({pet,area,expanded:true,position:'free',offset:{x:-620,y:-200},size:{width:450,height:500}});assert.deepEqual(view.pet,pet);assert.equal(view.panel.x,pet.x-620);inside(view.bounds,area);});
test('dragging the mascot to the left edge can flip the conversation to its right',()=>{const view=computeLayout({pet:{...pet,x:12},area,expanded:true,position:'left',autoSide:true});assert.equal(view.position,'right');assert.equal(view.pet.x,12);inside(view.bounds,area);});
test('large requested panel is contained on smaller or negative-coordinate displays',()=>{for(const a of[{x:0,y:0,width:640,height:480},{x:-1280,y:0,width:1280,height:720},{x:0,y:0,width:500,height:400}]){const view=computeLayout({pet:{...pet,x:a.x+a.width-pet.width-10,y:a.height-pet.height-10},area:a,expanded:true,position:'left',size:{width:1400,height:1600}});inside(view.bounds,a);const local=appearance(view,.8,true);assert.ok(local.layout.panel.width>0);assert.ok(local.layout.pet.height>0);}});
test('pet scaling is continuous and bounded without changing aspect ratio cells',()=>{assert.ok(petSize(.73).height>petSize(.72).height);assert.deepEqual(petSize(.1),petSize(.45));assert.deepEqual(petSize(4),petSize(1.6));});
test('the mascot can reach the bottom of the work area with or without the panel',()=>{
 const display={x:-1280,y:-400,width:1280,height:800};
 const bottom=display.y+display.height;
 for(const expanded of [false,true]){
  const view=computeLayout({pet:{...pet,x:-220,y:bottom},area:display,expanded});
  assert.equal(view.pet.y+view.pet.height,bottom-2);
  assert.equal(view.bounds.y+view.bounds.height,bottom-2);
  const local=appearance(view,.8,expanded).layout;
  assert.equal(view.bounds.y+local.pet.y+8+local.pet.height,bottom-2);
  if(expanded) assert.ok(view.panel.y+view.panel.height<=bottom-8);
  inside(view.bounds,display);
 }
});
