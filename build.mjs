import {copyFileSync,mkdirSync} from 'node:fs';mkdirSync('dist',{recursive:true});for(const f of ['index.html','style.css'])copyFileSync(f,'dist/'+f);
