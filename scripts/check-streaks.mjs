import assert from 'node:assert/strict';
import {rewards,milestones} from '../app/streaks.ts';
const date=i=>new Date(Date.UTC(2024,1,27+i)).toISOString().slice(0,10);
const sessions=[];
const readingDays={};
const state={sessions,readingDays};
for(let i=0;i<365;i++){
  const today=date(i);
  readingDays[today]=['clf'];
  sessions.push({id:String(i),date:today,minutes:10,path:'clf'});
  const r=rewards(state,today);
  assert.equal(r.current,i+1);
  assert.equal(r.earned.size,milestones.filter(([n])=>n<=i+1).length);
}
assert.equal(rewards(state,date(365)).current,365);
assert.equal(rewards(state,date(366)).current,0);
assert.equal(rewards(state,date(366)).earned.size,8);
assert.equal(rewards(state,date(366)).earned.get(3),'2024-02-29');
assert.equal(rewards(state,date(364),'other').current,0);
assert.equal(rewards({sessions:[{id:'sample-1',date:date(0),minutes:10}]},date(0)).current,0);
readingDays[date(367)]=['clf'];
assert.equal(rewards(state,date(367)).current,1);
console.log('All eight badges, duplicate dates, leap day, path filters, demo data and streak resets passed.');
