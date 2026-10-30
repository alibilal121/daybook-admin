import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect,useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { useLocale } from '../../contexts/LocaleContext';
import { SettingsSection } from '../../components/integrations/IntegrationCard';
export default function QrLoginSettings(){
  useAdminText();

 const {lang}=useLocale(),ar=lang!=='en',tr=(a,b)=>ar?a:b;
 const [enabled,setEnabled]=useState(null),[busy,setBusy]=useState(false);
 useEffect(()=>{api.get('/admin/integrations/qr-login').then(r=>setEnabled(r.data.enabled)).catch(()=>setEnabled(null))},[]);
 async function change(){
  setBusy(true);
  try{const r=await api.put('/admin/integrations/qr-login',{enabled:!enabled});setEnabled(r.data.enabled);toast.success(adminText(tr('تم حفظ إعداد QR','QR setting saved')))}catch{toast.error(adminText(tr('تعذر الحفظ','Could not save')))}finally{setBusy(false)}
 }
 return <SettingsSection title={adminText(tr('الدخول إلى الويب عبر QR','QR web sign-in'))}>
  <p className="mb-3 text-sm text-zinc-600">{tr('يتطلب حسابًا مسجلًا في تطبيق الهاتف وموافقة صريحة. الرمز مؤقت وأحادي الاستخدام. لا يمنح الدخول إلى لوحة الإدارة.','Requires a signed-in mobile account and explicit approval. Codes expire and are single-use. QR sessions cannot access the admin panel.')}</p>
  <p className="mb-3 text-xs text-zinc-500">{tr('تعطيل الخيار يفصل جميع المتصفحات المرتبطة عبر QR ويلغي الطلبات المعلّقة.','Disabling disconnects all QR-linked browsers and cancels pending requests.')}</p>
  <button type="button" disabled={busy||enabled===null} onClick={change} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{actionLabel(enabled?tr('تعطيل دخول QR','Disable QR sign-in'):tr('تفعيل دخول QR','Enable QR sign-in'))}</button>
 </SettingsSection>
}