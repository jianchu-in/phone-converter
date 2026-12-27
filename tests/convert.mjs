// Exercise the same bundled zip codec and worker dispatch as the browser.
import {readFileSync,writeFileSync} from "node:fs";
const [, ,direction,input,output,space] = process.argv;
globalThis.self = globalThis;
globalThis.postMessage = result => {
  if (result.type === "progress") return;
  if (result.type === "done") writeFileSync(output,new Uint8Array(result.buffer));
  else process.exitCode = 1;
  console.log(JSON.stringify({...result,buffer:undefined}));
};
await import("../worker.js");
const raw=readFileSync(input);
await self.onmessage({data:{direction,file:new File([raw],input),buffer:raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),
  space:space===undefined?null:Number(space),options:{storyMode:"both",keyMode:"blank",stripStatus:true,...JSON.parse(process.argv[6]||"{}")}}});
