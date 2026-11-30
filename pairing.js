import {pagesEdition} from './config.js';

const storageKey='plant-room:paired-browser:1';
const idPattern=/^[A-Za-z0-9_-]{20,200}$/;
const secretPattern=/^[a-f0-9]{64}$/;
export const pairing=()=>pagesEdition ? JSON.parse(localStorage.getItem(storageKey)||'null') : null;

export class PairingError extends Error {}

export async function rpc(action,data={},device=pairing()){
  if(!device||!idPattern.test(device.deployment)) throw new PairingError('Pair this browser to open Plant Room.');
  const url='https://script.google.com/macros/s/'+device.deployment+'/exec';
  let result;
  try{
    const response=await fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=UTF-8'},
      body:JSON.stringify({action,token:device.token,...data}),signal:AbortSignal.timeout(60000)});
    result=await response.json();
  }catch{
    throw new Error('Could not reach Plant Room. Check your connection and Apps Script deployment.');
  }
  if(result.auth===false) throw new PairingError(result.error);
  if(!result.ok) throw new Error(result.error||'Could not complete that change.');
  return result;
}
export async function pairBrowser(code,label){
  const [prefix,deployment,setup,...extra]=code.trim().split('.');
  if(prefix!=='PR2'||!idPattern.test(deployment)||!secretPattern.test(setup)||extra.length){
    throw new Error('Enter the complete setup code from Plant Room Apps Script.');
  }
  const result=await rpc('pair',{code:setup,label},{deployment});
  if(!secretPattern.test(result.token)) throw new Error('Apps Script did not return a valid browser key.');
  localStorage.setItem(storageKey,JSON.stringify({deployment,token:result.token}));
}
export function clearPairing(){
  localStorage.removeItem(storageKey);
}
