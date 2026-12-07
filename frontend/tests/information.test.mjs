import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dayKey,dayStart,monday,shiftDay,hourLabel,deadline} from '../src/features/information/dates.ts'
test('dates et heures de Kinshasa indépendantes du fuseau de l’appareil',()=>{
 assert.equal(dayKey('2026-12-06 23:30:00.000Z'),'2026-12-07')
 assert.equal(dayStart('2026-12-07'),'2026-12-06 23:00:00.000Z')
 assert.equal(monday('2026-12-13'),'2026-12-07')
 assert.equal(shiftDay('2026-12-31',1),'2027-01-01')
 assert.equal(hourLabel('2026-12-07 07:00:00.000Z'),'08:00')
})
test('échéances calculées en heure locale de Kinshasa',()=>{
 const now=new Date('2026-12-07T08:00:00Z')
 assert.equal(deadline('2026-12-07T08:00:00Z',now).label,'Échéance dépassée')
 assert.equal(deadline('2026-12-07T11:00:00Z',now).label,'À remettre aujourd’hui')
 assert.equal(deadline('2026-12-09T08:00:00Z',now).label,'Échéance proche')
 assert.equal(deadline('2026-12-14T08:00:00Z',now).label,'Échéance à venir')
})
