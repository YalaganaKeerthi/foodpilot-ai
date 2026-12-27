import assert from 'node:assert/strict'
import { isMoreFoodRequest, isAllFollowup, wantsAllSearch, searchArgs, pageInfo, selectSearchPage, collectAllPages, getFoodContinuation } from '../src/utils/foodContinuation.js'
const dataset=Array.from({length:257},(_,i)=>({id:'D'+i,name:'Dish '+i,price:100}))
const kind='search_food'
const base={max_price:300,cuisine:'South Indian',min_rating:4,min_spice:0}
const page=(args,rows=dataset,key='results')=>{
 const items=rows.slice(args.offset,args.offset+args.limit)
 const has_more=args.offset+items.length<rows.length
 return {[key]:items,count:items.length,total_count:rows.length,offset:args.offset,limit:args.limit,has_more,next_offset:has_more?args.offset+items.length:null}
}
assert(isMoreFoodRequest('I need more'))
assert(isMoreFoodRequest('Show more restaurants'))
assert(isAllFollowup('Show all'))
assert(isAllFollowup('అన్నీ చూపించు'))
assert(wantsAllSearch('Show all vegetarian pizzas under 300'))
assert(!isAllFollowup('Show all orders'))
assert(!wantsAllSearch('I am allergic to peanuts'))
const args=searchArgs(base,null,false)
assert.deepEqual(args,{...base,offset:0,limit:12})
const first=page(args)
const a=selectSearchPage(kind,first.results,args,null,pageInfo(kind,first,args),false)
assert.equal(a.items.length,12)
assert.equal(a.summary.total,257)
const bArgs=searchArgs({},a.continuation,false)
assert.deepEqual(bArgs,{...base,offset:12,limit:12})
const bPage=page(bArgs)
const b=selectSearchPage(kind,bPage.results,bArgs,a.continuation,pageInfo(kind,bPage,bArgs),false)
assert.equal(b.items.length,12)
assert.equal(b.continuation.seen.length,24)
assert(!a.items.some(item=>b.items.some(other=>other.id===item.id)))
assert.equal(getFoodContinuation([{role:'assistant',foodContinuation:b.continuation}]).nextOffset,24)
const allArgs=searchArgs({},b.continuation,true)
assert.deepEqual(allArgs,{...base,offset:0,limit:100})
let calls=[]
const execution=async (tool,args)=>{
 assert.equal(tool,kind)
 calls.push(args.offset)
 assert.equal(args.max_price,300)
 return {status:'success',result:page(args)}
}
const c=await collectAllPages(kind,page(allArgs),allArgs,execution,()=>{})
assert.deepEqual(calls,[100,200])
const all=selectSearchPage(kind,c.result.results,allArgs,b.continuation,c.info,true,c.incomplete)
assert.equal(all.items.length,257)
assert(all.summary.complete&&all.continuation.exhausted)
assert.equal(new Set(all.items.map(x=>x.id)).size,257)
const fail=await collectAllPages(kind,page(allArgs),allArgs,async()=>({status:'error'}),()=>{})
const partial=selectSearchPage(kind,fail.result.results,allArgs,b.continuation,fail.info,true,fail.incomplete)
assert(!partial.summary.complete)
assert.equal(partial.continuation.nextOffset,100)
assert.equal(partial.items.length,100)
const old=await collectAllPages(kind,{results:dataset.slice(0,100)},allArgs,()=>{throw new Error('unexpected call')},()=>{})
assert(old.incomplete)
const missing=selectSearchPage(kind,old.result.results,allArgs,null,old.info,true,old.incomplete)
assert(!missing.summary.complete&&missing.continuation.unavailable)
const changed=await collectAllPages(kind,page(allArgs),allArgs,async(tool,args)=>({status:'success',result:page(args,dataset.slice(0,256))}),()=>{})
assert(changed.incomplete&&changed.info.next===100)
const duplicate=selectSearchPage(kind,[dataset[0],dataset[0],...dataset.slice(2)],allArgs,null,{total:257,next:null},true,false)
assert(!duplicate.summary.complete)
const rkind='search_restaurants'
const restArgs=searchArgs({cuisine:'South Indian'},null,true)
const rest=await collectAllPages(rkind,page(restArgs,dataset,'restaurants'),restArgs,async (tool,args)=>({status:'success',result:page(args,dataset,'restaurants')}),()=>{})
assert.equal(selectSearchPage(rkind,rest.result.restaurants,restArgs,null,rest.info,true).items.length,257)
console.log('PASS: initial 12, next 12, all 257 (100+100+57), restaurant all, filter preservation, duplicates, partial failure, catalog changes and older server.')
