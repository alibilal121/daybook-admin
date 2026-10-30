import { adminText, useAdminText } from "../i18n/adminText";
import {useEffect,useRef} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {useAuth} from '../contexts/AuthContext';
import {useLocale} from '../contexts/LocaleContext';
import {findActiveNav,canSee,navLabel} from './navConfig';
export default function HubTabs(){
  useAdminText();

 const {pathname}=useLocation(),{features,user}=useAuth(),{t}=useLocale();const current=useRef(null);
 const active=findActiveNav(pathname),ctx={features,role:user?.role};
 const accountTabs=['/profile','/security'].includes(pathname) ? [{to:'/profile',label:'My profile',labelKey:'admin.profile.title'},{to:'/security',label:'Account security',labelKey:'admin.profile.security'}] : null;
 const tabs=accountTabs || (active?.tabs||[]).filter(tab=>canSee({...tab,feature:tab.feature||active.item.feature||active.section.feature,roles:tab.roles||active.item.roles||active.section.roles},ctx));
 const path=pathname.replace(/\/$/,'')||'/';
 const show=(!!accountTabs||active?.item.strip!==false)&&tabs.length>=2&&tabs.some(tab=>tab.to===path);
 useEffect(()=>{if(show)current.current?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})},[path,show]);
 if(!show)return null;
 return <nav aria-label={adminText(t('admin.nav.v2.page_sections'))} className="admin-hub-tabs"><div className="admin-tab-list">{tabs.map(tab=><Link className="admin-tab" key={tab.to} ref={tab.to===path?current:undefined} to={tab.to} aria-current={tab.to===path?'page':undefined}>{navLabel(tab,t)}</Link>)}</div></nav>;
}
