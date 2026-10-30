import { adminText, useAdminText } from "../i18n/adminText";
import {useEffect,useState} from 'react';
import api from '../api/client';
import {useAuth} from '../contexts/AuthContext';
import SecurityPage from '../pages/settings/SecurityPage';
export default function AdminSecurityGate({children}){
  useAdminText();

 const {user,logout}=useAuth();const [state,setState]=useState(null),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const required=['admin','developer'].includes(user?.role);
 async function load(){try{const r=await api.get('/admin/2fa/status');setState(r.data);setError(adminText(''))}catch{setState({failed:true});setError(adminText('Could not check security. Retry.'));}}
 useEffect(()=>{if(!required)return;load();const event=()=>load();window.addEventListener('admin:requires-2fa',event);return()=>window.removeEventListener('admin:requires-2fa',event)},[required,user?.id]);
 async function verify(e){e.preventDefault();setBusy(true);setError(adminText(''));try{const r=await api.post('/admin/2fa/verify',{code:code.trim()});if(!r.data.valid)throw new Error();localStorage.setItem('admin_token',r.data.token);location.reload();}catch{setError(adminText('Invalid or already used code. Try a new authenticator code or an unused recovery code.'));}finally{setBusy(false)}}
 if(!required)return children;
 if(state?.enabled&&state?.verified)return children;
 return <main className="min-h-screen bg-zinc-50 text-zinc-900 p-4 sm:p-8"><div className="mx-auto max-w-3xl">
  <div className="flex items-center justify-between gap-4 mb-6"><strong>{adminText("Erydu · Admin security")}</strong><button onClick={logout} className="underline text-sm">{adminText("Sign out")}</button></div>
  {!state?<p role="status">{adminText("Checking security…")}</p>:state.failed?<button onClick={load}>{adminText("Retry security check")}</button>:!state.enabled?<><p className="rounded-xl border border-amber-200 bg-amber-50 p-4">{adminText("Two-factor authentication is required before using the admin panel. Save your recovery codes before continuing.")}</p><SecurityPage mandatory onReady={()=>location.reload()}/></>:
  <form onSubmit={verify} className="mx-auto max-w-md rounded-2xl border bg-white p-6">
   <h1 className="text-xl font-bold">{adminText("Verify your admin session")}</h1><p className="mt-3 text-sm text-zinc-600">{adminText("Enter an authenticator code or one unused recovery code.")}</p>
   <input aria-label={adminText("Authenticator or recovery code")} autoComplete="one-time-code" autoFocus value={code} onChange={e=>setCode(e.target.value.replace(/[^a-zA-Z0-9]/g,'').slice(0,32))} className="my-5 w-full rounded-xl border p-3 font-mono text-xl" />
   <button disabled={busy||code.length<6} className="w-full rounded-xl bg-emerald-700 p-3 text-white disabled:opacity-50">{busy?adminText('Verifying…'):adminText('Verify')}</button>
  </form>}
  {error&&<p role="alert" className="mt-4 text-red-700">{error}</p>}
 </div></main>;
}
