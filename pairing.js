import {pagesEdition,plantRoomEndpoint} from './config.js?v=1.7.0';

export const lifeHqStorageKeys=['hl.endpoint','hl.token'];
const endpointPattern=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,200}\/exec$/;
const tokenPattern=/^[a-f0-9]{64}$/;

export function pairing(){
  if(!pagesEdition)return null;
  try{
    const [endpoint,token]=lifeHqStorageKeys.map(key=>JSON.parse(localStorage.getItem(key)||'null'));
    return typeof endpoint==='string'&&endpointPattern.test(endpoint)&&
      typeof token==='string'&&tokenPattern.test(token)?token:null;
  }catch{
    return null;
  }
}

export class PairingError extends Error {}

export async function rpc(action,data={}){
  const token=pairing();
  if(!token)throw new PairingError('Connect this device in Life HQ to open your plants.');
  let result;
  try{
    const response=await fetch(plantRoomEndpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=UTF-8'},
      body:JSON.stringify({...data,action,token}),signal:AbortSignal.timeout(60000)});
    result=await response.json();
  }catch{
    throw new Error('Could not reach Plant Room. Check your connection and try again.');
  }
  if(token!==pairing())throw new PairingError('Your Life HQ connection changed. Try again.');
  if(result.auth===false){
    window.dispatchEvent(new CustomEvent('plant-room:access-lost',{detail:result.error}));
    throw new PairingError(result.error);
  }
  if(!result.ok)throw new Error(result.error||'Could not complete that change.');
  return result;
}
