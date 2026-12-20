import {fields} from '../shared'
import {writeFileSync} from 'node:fs'
const parameter=(name:string,location='path',schema:any={type:'string'})=>({name,in:location,required:location!=='query',schema})
const kind=parameter('kind','path',{type:'string',enum:Object.keys(fields)})
const id=parameter('id','path',{type:'string',format:'uuid'})
const read=(summary:string,parameters:any[]=[])=>({summary,parameters,responses:{200:{description:'Success'},401:{description:'Sign in required'},422:{description:'Invalid input'}}})
const write=(summary:string,parameters:any[]=[],schema:any={type:'object'})=>({...read(summary,[parameter('X-Clinic','header',{type:'string',enum:['1']}),...parameters]),requestBody:{required:true,content:{'application/json':{schema}}}})
const key=parameter('Idempotency-Key','header',{type:'string',format:'uuid'})
const paths={
 '/login':{post:{...write('Authenticate',[],{type:'object',required:['email','password'],properties:{email:{type:'string',format:'email'},password:{type:'string',format:'password'},code:{type:'string'}}}),security:[]}},
 '/logout':{post:write('Revoke session')},'/security':{post:write('Manage MFA, password and sessions')},
 '/workspace':{get:read('Clinic snapshot')},
 '/{kind}':{get:read('List records',[kind,parameter('page','query',{type:'integer',minimum:1}),parameter('limit','query',{type:'integer',minimum:1,maximum:100})]),post:write('Create record',[kind,key])},
 '/{kind}/{id}':{patch:write('Replace editable record',[kind,id,key],{type:'object',required:['version'],properties:{version:{type:'integer'}}})},
 '/documents/{id}':{get:read('Private download',[id])}
}
writeFileSync('openapi.json',JSON.stringify({openapi:'3.0.3',info:{title:'Ayushma',version:'0.1.0'},servers:[{url:'/api/v1'}],security:[{session:[]}],components:{securitySchemes:{session:{type:'apiKey',in:'cookie',name:'sid'}}},paths},null,2))
