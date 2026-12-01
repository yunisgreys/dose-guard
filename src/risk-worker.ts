import {fair} from './engines/models.js';
self.onmessage=(e:MessageEvent<{key:string;args:[number,number,number,number,number]}>)=>{self.postMessage({key:e.data.key,result:fair(...e.data.args)})};
