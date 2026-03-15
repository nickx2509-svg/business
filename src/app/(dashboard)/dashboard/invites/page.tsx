import { auth } from '@/auth'
import AdminInvitesMain from '@/components/DashboardPagesAllRoles/Admin/invites/AdminInvitesMain';
import { redirect } from 'next/navigation';
import React from 'react'

async function Invite() {
  const session = await auth();
  if(!session?.user){
    redirect("/auth/login")
  }
  if(!session.user.companyId){
    redirect("/auth/onboarding")
  }
  const role = session.user.role;
  const name = session.user.name;

  return (
    <div>
    {role === "ADMIN" && <AdminInvitesMain name={name} />}    
    </div>
  )
}

 export default Invite
