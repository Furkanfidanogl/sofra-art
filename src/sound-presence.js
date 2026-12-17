import {backendEnabled} from './backend.js';
import {startRituals} from './rituals.js';

if(backendEnabled()){
  let id;
  try{id=localStorage.getItem('sofra-night-visitor')}catch{}
  if(!/^[0-9a-f-]{36}$/.test(id||'')){
    id=crypto.randomUUID();
    try{localStorage.setItem('sofra-night-visitor',id)}catch{}
  }
  startRituals(id);
}
