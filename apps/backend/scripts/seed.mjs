import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
const hotels = [
  ['lakeview-bhopal', 'Lakeview Retreat', 'Bhopal', 'Synthetic lakeside property for testing.', 2400],
  ['palace-jaipur', 'Amber Courtyard', 'Jaipur', 'Synthetic heritage-style property for testing.', 3200],
  ['coast-goa', 'Coastal Haven', 'Goa', 'Synthetic coastal property for testing.', 3800],
];
try {
  for (const [slug,name,destination,description,price] of hotels) {
    const p = await db.property.upsert({where:{slug},update:{},create:{slug,name,destination,description}});
    const policy = await db.cancellationPolicy.upsert({where:{propertyId_name:{propertyId:p.id,name:'Flexible'}},update:{},create:{propertyId:p.id,name:'Flexible',freeBeforeHours:24,feePercent:50}});
    for (const [name,capacity,rate] of [['Standard',2,price],['Deluxe',3,price+1100]]) {
      const type = await db.roomType.upsert({where:{propertyId_name:{propertyId:p.id,name}},update:{},create:{propertyId:p.id,name,capacity,baseRate:rate}});
      await db.ratePlan.upsert({where:{roomTypeId_name:{roomTypeId:type.id,name:'Flexible'}},update:{},create:{roomTypeId:type.id,policyId:policy.id,name:'Flexible'}});
      for (const code of ['01','02']) {
        const room = await db.room.upsert({where:{roomTypeId_code:{roomTypeId:type.id,code}},update:{},create:{roomTypeId:type.id,code}});
        const today = new Date(); today.setUTCHours(0,0,0,0);
        await db.inventoryNight.createMany({data:Array.from({length:60},(_,i)=>({roomId:room.id,stayDate:new Date(today.getTime()+i*86400000)})),skipDuplicates:true});
      }
    }
  }
  console.log('Synthetic catalog seeded; existing inventory states preserved.');
  console.log({properties:await db.property.count(),roomTypes:await db.roomType.count(),rooms:await db.room.count(),inventoryNights:await db.inventoryNight.count()});
} finally { await db.$disconnect(); }
