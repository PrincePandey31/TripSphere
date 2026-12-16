import { PrismaClient, type Role } from '@prisma/client';
import { hashPassword } from '../src/security.js';
const db=new PrismaClient();
const password=process.env.TRIPSPHERE_DEMO_PASSWORD ?? '';
const accounts: [string,Role][]=[['traveler@tripsphere.example','TRAVELER'],['manager@tripsphere.example','PROPERTY_MANAGER'],['support@tripsphere.example','SUPPORT_AGENT'],['admin@tripsphere.example','ADMIN']];
try {
  if(password.length<12 || password.length>128) throw new Error('Demo password must have 12–128 characters.');
  const property=await db.property.findUniqueOrThrow({where:{slug:'lakeview-bhopal'}});
  const hashes=await Promise.all(accounts.map(()=>hashPassword(password)));
  await db.$transaction(async tx=>{
    for(const [i,[email,role]] of accounts.entries()){
      const old=await tx.user.findUnique({where:{email}});
      if(old && old.role!==role) throw new Error('Existing account has unexpected role: '+email);
      const u=old??await tx.user.create({data:{email,role,passwordHash:hashes[i]}});
      if(!old && role==='PROPERTY_MANAGER') await tx.propertyStaff.create({data:{propertyId:property.id,userId:u.id}});
      console.log(email,role,old?'exists; unchanged':'created');
    }
  });
} finally {await db.$disconnect();}
