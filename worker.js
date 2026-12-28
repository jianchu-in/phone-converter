(function(){"use strict";function Jt(t){let r=t.length;for(;--r>=0;)t[r]=0}const ri=0,Cn=1,ii=2,ai=3,si=258,Xe=29,oe=256,le=oe+1+Xe,Vt=30,qe=19,Rn=2*le+1,jt=15,Je=16,oi=7,Ve=256,Tn=16,Dn=17,On=18,Qe=new Uint8Array([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]),Te=new Uint8Array([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]),li=new Uint8Array([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7]),Nn=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),fi=512,Bt=new Array((le+2)*2);Jt(Bt);const fe=new Array(Vt*2);Jt(fe);const de=new Array(fi);Jt(de);const he=new Array(si-ai+1);Jt(he);const tn=new Array(Xe);Jt(tn);const De=new Array(Vt);Jt(De);function en(t,r,e,s,i){this.static_tree=t,this.extra_bits=r,this.extra_base=e,this.elems=s,this.max_length=i,this.has_stree=t&&t.length}let Bn,Fn,Un;function nn(t,r){this.dyn_tree=t,this.max_code=0,this.stat_desc=r}const Pn=t=>t<256?de[t]:de[256+(t>>>7)],ce=(t,r)=>{t.pending_buf[t.pending++]=r&255,t.pending_buf[t.pending++]=r>>>8&255},yt=(t,r,e)=>{t.bi_valid>Je-e?(t.bi_buf|=r<<t.bi_valid&65535,ce(t,t.bi_buf),t.bi_buf=r>>Je-t.bi_valid,t.bi_valid+=e-Je):(t.bi_buf|=r<<t.bi_valid&65535,t.bi_valid+=e)},Ct=(t,r,e)=>{yt(t,e[r*2],e[r*2+1])},Zn=(t,r)=>{let e=0;do e|=t&1,t>>>=1,e<<=1;while(--r>0);return e>>>1},di=t=>{t.bi_valid===16?(ce(t,t.bi_buf),t.bi_buf=0,t.bi_valid=0):t.bi_valid>=8&&(t.pending_buf[t.pending++]=t.bi_buf&255,t.bi_buf>>=8,t.bi_valid-=8)},hi=(t,r)=>{const e=r.dyn_tree,s=r.max_code,i=r.stat_desc.static_tree,n=r.stat_desc.has_stree,o=r.stat_desc.extra_bits,a=r.stat_desc.extra_base,h=r.stat_desc.max_length;let f,c,k,b,d,g,_=0;for(b=0;b<=jt;b++)t.bl_count[b]=0;for(e[t.heap[t.heap_max]*2+1]=0,f=t.heap_max+1;f<Rn;f++)c=t.heap[f],b=e[e[c*2+1]*2+1]+1,b>h&&(b=h,_++),e[c*2+1]=b,!(c>s)&&(t.bl_count[b]++,d=0,c>=a&&(d=o[c-a]),g=e[c*2],t.opt_len+=g*(b+d),n&&(t.static_len+=g*(i[c*2+1]+d)));if(_!==0){do{for(b=h-1;t.bl_count[b]===0;)b--;t.bl_count[b]--,t.bl_count[b+1]+=2,t.bl_count[h]--,_-=2}while(_>0);for(b=h;b!==0;b--)for(c=t.bl_count[b];c!==0;)k=t.heap[--f],!(k>s)&&(e[k*2+1]!==b&&(t.opt_len+=(b-e[k*2+1])*e[k*2],e[k*2+1]=b),c--)}},Ln=(t,r,e)=>{const s=new Array(jt+1);let i=0,n,o;for(n=1;n<=jt;n++)i=i+e[n-1]<<1,s[n]=i;for(o=0;o<=r;o++){let a=t[o*2+1];a!==0&&(t[o*2]=Zn(s[a]++,a))}},ci=()=>{let t,r,e,s,i;const n=new Array(jt+1);for(e=0,s=0;s<Xe-1;s++)for(tn[s]=e,t=0;t<1<<Qe[s];t++)he[e++]=s;for(he[e-1]=s,i=0,s=0;s<16;s++)for(De[s]=i,t=0;t<1<<Te[s];t++)de[i++]=s;for(i>>=7;s<Vt;s++)for(De[s]=i<<7,t=0;t<1<<Te[s]-7;t++)de[256+i++]=s;for(r=0;r<=jt;r++)n[r]=0;for(t=0;t<=143;)Bt[t*2+1]=8,t++,n[8]++;for(;t<=255;)Bt[t*2+1]=9,t++,n[9]++;for(;t<=279;)Bt[t*2+1]=7,t++,n[7]++;for(;t<=287;)Bt[t*2+1]=8,t++,n[8]++;for(Ln(Bt,le+1,n),t=0;t<Vt;t++)fe[t*2+1]=5,fe[t*2]=Zn(t,5);Bn=new en(Bt,Qe,oe+1,le,jt),Fn=new en(fe,Te,0,Vt,jt),Un=new en(new Array(0),li,0,qe,oi)},Mn=t=>{let r;for(r=0;r<le;r++)t.dyn_ltree[r*2]=0;for(r=0;r<Vt;r++)t.dyn_dtree[r*2]=0;for(r=0;r<qe;r++)t.bl_tree[r*2]=0;t.dyn_ltree[Ve*2]=1,t.opt_len=t.static_len=0,t.sym_next=t.matches=0},$n=t=>{t.bi_valid>8?ce(t,t.bi_buf):t.bi_valid>0&&(t.pending_buf[t.pending++]=t.bi_buf),t.bi_buf=0,t.bi_valid=0},jn=(t,r,e,s)=>{const i=r*2,n=e*2;return t[i]<t[n]||t[i]===t[n]&&s[r]<=s[e]},rn=(t,r,e)=>{const s=t.heap[e];let i=e<<1;for(;i<=t.heap_len&&(i<t.heap_len&&jn(r,t.heap[i+1],t.heap[i],t.depth)&&i++,!jn(r,s,t.heap[i],t.depth));)t.heap[e]=t.heap[i],e=i,i<<=1;t.heap[e]=s},Hn=(t,r,e)=>{let s,i,n=0,o,a;if(t.sym_next!==0)do s=t.pending_buf[t.sym_buf+n++]&255,s+=(t.pending_buf[t.sym_buf+n++]&255)<<8,i=t.pending_buf[t.sym_buf+n++],s===0?Ct(t,i,r):(o=he[i],Ct(t,o+oe+1,r),a=Qe[o],a!==0&&(i-=tn[o],yt(t,i,a)),s--,o=Pn(s),Ct(t,o,e),a=Te[o],a!==0&&(s-=De[o],yt(t,s,a)));while(n<t.sym_next);Ct(t,Ve,r)},an=(t,r)=>{const e=r.dyn_tree,s=r.stat_desc.static_tree,i=r.stat_desc.has_stree,n=r.stat_desc.elems;let o,a,h=-1,f;for(t.heap_len=0,t.heap_max=Rn,o=0;o<n;o++)e[o*2]!==0?(t.heap[++t.heap_len]=h=o,t.depth[o]=0):e[o*2+1]=0;for(;t.heap_len<2;)f=t.heap[++t.heap_len]=h<2?++h:0,e[f*2]=1,t.depth[f]=0,t.opt_len--,i&&(t.static_len-=s[f*2+1]);for(r.max_code=h,o=t.heap_len>>1;o>=1;o--)rn(t,e,o);f=n;do o=t.heap[1],t.heap[1]=t.heap[t.heap_len--],rn(t,e,1),a=t.heap[1],t.heap[--t.heap_max]=o,t.heap[--t.heap_max]=a,e[f*2]=e[o*2]+e[a*2],t.depth[f]=(t.depth[o]>=t.depth[a]?t.depth[o]:t.depth[a])+1,e[o*2+1]=e[a*2+1]=f,t.heap[1]=f++,rn(t,e,1);while(t.heap_len>=2);t.heap[--t.heap_max]=t.heap[1],hi(t,r),Ln(e,h,t.bl_count)},Wn=(t,r,e)=>{let s,i=-1,n,o=r[1],a=0,h=7,f=4;for(o===0&&(h=138,f=3),r[(e+1)*2+1]=65535,s=0;s<=e;s++)n=o,o=r[(s+1)*2+1],!(++a<h&&n===o)&&(a<f?t.bl_tree[n*2]+=a:n!==0?(n!==i&&t.bl_tree[n*2]++,t.bl_tree[Tn*2]++):a<=10?t.bl_tree[Dn*2]++:t.bl_tree[On*2]++,a=0,i=n,o===0?(h=138,f=3):n===o?(h=6,f=3):(h=7,f=4))},Kn=(t,r,e)=>{let s,i=-1,n,o=r[1],a=0,h=7,f=4;for(o===0&&(h=138,f=3),s=0;s<=e;s++)if(n=o,o=r[(s+1)*2+1],!(++a<h&&n===o)){if(a<f)do Ct(t,n,t.bl_tree);while(--a!==0);else n!==0?(n!==i&&(Ct(t,n,t.bl_tree),a--),Ct(t,Tn,t.bl_tree),yt(t,a-3,2)):a<=10?(Ct(t,Dn,t.bl_tree),yt(t,a-3,3)):(Ct(t,On,t.bl_tree),yt(t,a-11,7));a=0,i=n,o===0?(h=138,f=3):n===o?(h=6,f=3):(h=7,f=4)}},ui=t=>{let r;for(Wn(t,t.dyn_ltree,t.l_desc.max_code),Wn(t,t.dyn_dtree,t.d_desc.max_code),an(t,t.bl_desc),r=qe-1;r>=3&&t.bl_tree[Nn[r]*2+1]===0;r--);return t.opt_len+=3*(r+1)+5+5+4,r},_i=(t,r,e,s)=>{let i;for(yt(t,r-257,5),yt(t,e-1,5),yt(t,s-4,4),i=0;i<s;i++)yt(t,t.bl_tree[Nn[i]*2+1],3);Kn(t,t.dyn_ltree,r-1),Kn(t,t.dyn_dtree,e-1)},pi=t=>{let r=4093624447,e;for(e=0;e<=31;e++,r>>>=1)if(r&1&&t.dyn_ltree[e*2]!==0)return 0;if(t.dyn_ltree[18]!==0||t.dyn_ltree[20]!==0||t.dyn_ltree[26]!==0)return 1;for(e=32;e<oe;e++)if(t.dyn_ltree[e*2]!==0)return 1;return 0};let Gn=!1;const mi=t=>{Gn||(ci(),Gn=!0),t.l_desc=new nn(t.dyn_ltree,Bn),t.d_desc=new nn(t.dyn_dtree,Fn),t.bl_desc=new nn(t.bl_tree,Un),t.bi_buf=0,t.bi_valid=0,Mn(t)},Yn=(t,r,e,s)=>{yt(t,(ri<<1)+(s?1:0),3),$n(t),ce(t,e),ce(t,~e),e&&t.pending_buf.set(t.window.subarray(r,r+e),t.pending),t.pending+=e},gi=t=>{yt(t,Cn<<1,3),Ct(t,Ve,Bt),di(t)},bi=(t,r,e,s)=>{let i,n,o=0;t.level>0?(t.strm.data_type===2&&(t.strm.data_type=pi(t)),an(t,t.l_desc),an(t,t.d_desc),o=ui(t),i=t.opt_len+3+7>>>3,n=t.static_len+3+7>>>3,n<=i&&(i=n)):i=n=e+5,e+4<=i&&r!==-1?Yn(t,r,e,s):t.strategy===4||n===i?(yt(t,(Cn<<1)+(s?1:0),3),Hn(t,Bt,fe)):(yt(t,(ii<<1)+(s?1:0),3),_i(t,t.l_desc.max_code+1,t.d_desc.max_code+1,o+1),Hn(t,t.dyn_ltree,t.dyn_dtree)),Mn(t),s&&$n(t)},wi=(t,r,e)=>(t.pending_buf[t.sym_buf+t.sym_next++]=r,t.pending_buf[t.sym_buf+t.sym_next++]=r>>8,t.pending_buf[t.sym_buf+t.sym_next++]=e,r===0?t.dyn_ltree[e*2]++:(t.matches++,r--,t.dyn_ltree[(he[e]+oe+1)*2]++,t.dyn_dtree[Pn(r)*2]++),t.sym_next===t.sym_end);var yi=mi,vi=Yn,ki=bi,xi=wi,Si=gi,Ai={_tr_init:yi,_tr_stored_block:vi,_tr_flush_block:ki,_tr_tally:xi,_tr_align:Si},ue=(t,r,e,s)=>{let i=t&65535|0,n=t>>>16&65535|0,o=0;for(;e!==0;){o=e>2e3?2e3:e,e-=o;do i=i+r[s++]|0,n=n+i|0;while(--o);i%=65521,n%=65521}return i|n<<16|0};const Ei=()=>{let t,r=[];for(var e=0;e<256;e++){t=e;for(var s=0;s<8;s++)t=t&1?3988292384^t>>>1:t>>>1;r[e]=t}return r},Ii=new Uint32Array(Ei());var pt=(t,r,e,s)=>{const i=Ii,n=s+e;t^=-1;for(let o=s;o<n;o++)t=t>>>8^i[(t^r[o])&255];return t^-1},Ht={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"},_e={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_MEM_ERROR:-4,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8};const{_tr_init:zi,_tr_stored_block:sn,_tr_flush_block:Ci,_tr_tally:Zt,_tr_align:Ri}=Ai,{Z_NO_FLUSH:Lt,Z_PARTIAL_FLUSH:Ti,Z_FULL_FLUSH:Di,Z_FINISH:xt,Z_BLOCK:Xn,Z_OK:mt,Z_STREAM_END:qn,Z_STREAM_ERROR:Rt,Z_DATA_ERROR:Oi,Z_BUF_ERROR:on,Z_DEFAULT_COMPRESSION:Ni,Z_FILTERED:Bi,Z_HUFFMAN_ONLY:Oe,Z_RLE:Fi,Z_FIXED:Ui,Z_DEFAULT_STRATEGY:Pi,Z_UNKNOWN:Zi,Z_DEFLATED:Ne}=_e,Li=9,Mi=15,$i=8,ln=256+1+29,ji=30,Hi=19,Wi=2*ln+1,Ki=15,it=3,Mt=258,Tt=Mt+it+1,Gi=32,Qt=42,fn=57,dn=69,hn=73,cn=91,un=103,Wt=113,pe=666,wt=1,te=2,Kt=3,ee=4,Yi=3,Gt=(t,r)=>(t.msg=Ht[r],r),Jn=t=>t*2-(t>4?9:0),$t=t=>{let r=t.length;for(;--r>=0;)t[r]=0},Xi=t=>{let r,e,s,i=t.w_size;r=t.hash_size,s=r;do e=t.head[--s],t.head[s]=e>=i?e-i:0;while(--r);r=i,s=r;do e=t.prev[--s],t.prev[s]=e>=i?e-i:0;while(--r)};let _n=(t,r,e)=>(r<<t.hash_shift^e)&t.hash_mask;const Yt=(t,r)=>{let e;if(t.legacy_hash)e=t.ins_h=_n(t,t.ins_h,t.window[r+it-1]);else{const i=t.window,n=i[r]|i[r+1]<<8|i[r+2]<<16|i[r+3]<<24;e=t.ins_h=Math.imul(n,66521)+66521>>>16&t.hash_mask}const s=t.prev[r&t.w_mask]=t.head[e];return t.head[e]=r,s},vt=t=>{const r=t.state;let e=r.pending;e>t.avail_out&&(e=t.avail_out),e!==0&&(t.output.set(r.pending_buf.subarray(r.pending_out,r.pending_out+e),t.next_out),t.next_out+=e,r.pending_out+=e,t.total_out+=e,t.avail_out-=e,r.pending-=e,r.pending===0&&(r.pending_out=0))},kt=(t,r)=>{Ci(t,t.block_start>=0?t.block_start:-1,t.strstart-t.block_start,r),t.block_start=t.strstart,vt(t.strm)},st=(t,r)=>{t.pending_buf[t.pending++]=r},me=(t,r)=>{t.pending_buf[t.pending++]=r>>>8&255,t.pending_buf[t.pending++]=r&255},pn=(t,r,e,s)=>{let i=t.avail_in;return i>s&&(i=s),i===0?0:(t.avail_in-=i,r.set(t.input.subarray(t.next_in,t.next_in+i),e),t.state.wrap===1?t.adler=ue(t.adler,r,i,e):t.state.wrap===2&&(t.adler=pt(t.adler,r,i,e)),t.next_in+=i,t.total_in+=i,i)},Vn=(t,r)=>{let e=t.max_chain_length,s=t.strstart,i,n,o=t.prev_length,a=t.nice_match;const h=t.strstart>t.w_size-Tt?t.strstart-(t.w_size-Tt):0,f=t.window,c=t.w_mask,k=t.prev,b=t.strstart+Mt;let d=f[s+o-1],g=f[s+o];t.prev_length>=t.good_match&&(e>>=2),a>t.lookahead&&(a=t.lookahead);do if(i=r,!(f[i+o]!==g||f[i+o-1]!==d||f[i]!==f[s]||f[++i]!==f[s+1])){s+=2,i++;do;while(f[++s]===f[++i]&&f[++s]===f[++i]&&f[++s]===f[++i]&&f[++s]===f[++i]&&f[++s]===f[++i]&&f[++s]===f[++i]&&f[++s]===f[++i]&&f[++s]===f[++i]&&s<b);if(n=Mt-(b-s),s=b-Mt,n>o){if(t.match_start=r,o=n,n>=a)break;d=f[s+o-1],g=f[s+o]}}while((r=k[r&c])>h&&--e!==0);return o<=t.lookahead?o:t.lookahead},ne=t=>{const r=t.w_size;let e,s,i;do{if(s=t.window_size-t.lookahead-t.strstart,t.strstart>=r+(r-Tt)&&(t.window.set(t.window.subarray(r,r+r-s),0),t.match_start-=r,t.strstart-=r,t.block_start-=r,t.insert>t.strstart&&(t.insert=t.strstart),Xi(t),s+=r),t.strm.avail_in===0)break;if(e=pn(t.strm,t.window,t.strstart+t.lookahead,s),t.lookahead+=e,t.legacy_hash){if(t.lookahead+t.insert>=it)for(i=t.strstart-t.insert,t.ins_h=t.window[i],t.ins_h=_n(t,t.ins_h,t.window[i+1]);t.insert&&(Yt(t,i),i++,t.insert--,!(t.lookahead+t.insert<it)););}else if(t.lookahead+t.insert>it)for(i=t.strstart-t.insert;t.insert&&(Yt(t,i),i++,t.insert--,!(t.lookahead+t.insert<=it)););}while(t.lookahead<Tt&&t.strm.avail_in!==0)},Qn=(t,r)=>{let e=t.pending_buf_size-5>t.w_size?t.w_size:t.pending_buf_size-5,s,i,n,o=0,a=t.strm.avail_in;do{if(s=65535,n=t.bi_valid+42>>3,t.strm.avail_out<n||(n=t.strm.avail_out-n,i=t.strstart-t.block_start,s>i+t.strm.avail_in&&(s=i+t.strm.avail_in),s>n&&(s=n),s<e&&(s===0&&r!==xt||r===Lt||s!==i+t.strm.avail_in)))break;o=r===xt&&s===i+t.strm.avail_in?1:0,sn(t,0,0,o),t.pending_buf[t.pending-4]=s,t.pending_buf[t.pending-3]=s>>8,t.pending_buf[t.pending-2]=~s,t.pending_buf[t.pending-1]=~s>>8,vt(t.strm),i&&(i>s&&(i=s),t.strm.output.set(t.window.subarray(t.block_start,t.block_start+i),t.strm.next_out),t.strm.next_out+=i,t.strm.avail_out-=i,t.strm.total_out+=i,t.block_start+=i,s-=i),s&&(pn(t.strm,t.strm.output,t.strm.next_out,s),t.strm.next_out+=s,t.strm.avail_out-=s,t.strm.total_out+=s)}while(o===0);return a-=t.strm.avail_in,a&&(a>=t.w_size?(t.matches=2,t.window.set(t.strm.input.subarray(t.strm.next_in-t.w_size,t.strm.next_in),0),t.strstart=t.w_size,t.insert=t.strstart):(t.window_size-t.strstart<=a&&(t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2&&t.matches++,t.insert>t.strstart&&(t.insert=t.strstart)),t.window.set(t.strm.input.subarray(t.strm.next_in-a,t.strm.next_in),t.strstart),t.strstart+=a,t.insert+=a>t.w_size-t.insert?t.w_size-t.insert:a),t.block_start=t.strstart),t.high_water<t.strstart&&(t.high_water=t.strstart),o?ee:r!==Lt&&r!==xt&&t.strm.avail_in===0&&t.strstart===t.block_start?te:(n=t.window_size-t.strstart,t.strm.avail_in>n&&t.block_start>=t.w_size&&(t.block_start-=t.w_size,t.strstart-=t.w_size,t.window.set(t.window.subarray(t.w_size,t.w_size+t.strstart),0),t.matches<2&&t.matches++,n+=t.w_size,t.insert>t.strstart&&(t.insert=t.strstart)),n>t.strm.avail_in&&(n=t.strm.avail_in),n&&(pn(t.strm,t.window,t.strstart,n),t.strstart+=n,t.insert+=n>t.w_size-t.insert?t.w_size-t.insert:n),t.high_water<t.strstart&&(t.high_water=t.strstart),n=t.bi_valid+42>>3,n=t.pending_buf_size-n>65535?65535:t.pending_buf_size-n,e=n>t.w_size?t.w_size:n,i=t.strstart-t.block_start,(i>=e||(i||r===xt)&&r!==Lt&&t.strm.avail_in===0&&i<=n)&&(s=i>n?n:i,o=r===xt&&t.strm.avail_in===0&&s===i?1:0,sn(t,t.block_start,s,o),t.block_start+=s,vt(t.strm)),o?Kt:wt)},mn=(t,r)=>{let e,s;for(;;){if(t.lookahead<Tt){if(ne(t),t.lookahead<Tt&&r===Lt)return wt;if(t.lookahead===0)break}if(e=0,t.lookahead>=it&&(e=Yt(t,t.strstart)),e!==0&&t.strstart-e<=t.w_size-Tt&&(t.match_length=Vn(t,e)),t.match_length>=it)if(s=Zt(t,t.strstart-t.match_start,t.match_length-it),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=it){t.match_length--;do t.strstart++,e=Yt(t,t.strstart);while(--t.match_length!==0);t.strstart++}else t.strstart+=t.match_length,t.match_length=0,t.legacy_hash&&(t.ins_h=t.window[t.strstart],t.ins_h=_n(t,t.ins_h,t.window[t.strstart+1]));else s=Zt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(s&&(kt(t,!1),t.strm.avail_out===0))return wt}return t.insert=t.strstart<it-1?t.strstart:it-1,r===xt?(kt(t,!0),t.strm.avail_out===0?Kt:ee):t.sym_next&&(kt(t,!1),t.strm.avail_out===0)?wt:te},re=(t,r)=>{let e,s,i;for(;;){if(t.lookahead<Tt){if(ne(t),t.lookahead<Tt&&r===Lt)return wt;if(t.lookahead===0)break}if(e=0,t.lookahead>=it&&(e=Yt(t,t.strstart)),t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=it-1,e!==0&&t.prev_length<t.max_lazy_match&&t.strstart-e<=t.w_size-Tt&&(t.match_length=Vn(t,e),t.match_length<=5&&(t.strategy===Bi||t.match_length===it&&t.strstart-t.match_start>4096)&&(t.match_length=it-1)),t.prev_length>=it&&t.match_length<=t.prev_length){i=t.strstart+t.lookahead-it,s=Zt(t,t.strstart-1-t.prev_match,t.prev_length-it),t.lookahead-=t.prev_length-1,t.prev_length-=2;do++t.strstart<=i&&(e=Yt(t,t.strstart));while(--t.prev_length!==0);if(t.match_available=0,t.match_length=it-1,t.strstart++,s&&(kt(t,!1),t.strm.avail_out===0))return wt}else if(t.match_available){if(s=Zt(t,0,t.window[t.strstart-1]),s&&kt(t,!1),t.strstart++,t.lookahead--,t.strm.avail_out===0)return wt}else t.match_available=1,t.strstart++,t.lookahead--}return t.match_available&&(s=Zt(t,0,t.window[t.strstart-1]),t.match_available=0),t.insert=t.strstart<it-1?t.strstart:it-1,r===xt?(kt(t,!0),t.strm.avail_out===0?Kt:ee):t.sym_next&&(kt(t,!1),t.strm.avail_out===0)?wt:te},qi=(t,r)=>{let e,s,i,n;const o=t.window;for(;;){if(t.lookahead<=Mt){if(ne(t),t.lookahead<=Mt&&r===Lt)return wt;if(t.lookahead===0)break}if(t.match_length=0,t.lookahead>=it&&t.strstart>0&&(i=t.strstart-1,s=o[i],s===o[++i]&&s===o[++i]&&s===o[++i])){n=t.strstart+Mt;do;while(s===o[++i]&&s===o[++i]&&s===o[++i]&&s===o[++i]&&s===o[++i]&&s===o[++i]&&s===o[++i]&&s===o[++i]&&i<n);t.match_length=Mt-(n-i),t.match_length>t.lookahead&&(t.match_length=t.lookahead)}if(t.match_length>=it?(e=Zt(t,1,t.match_length-it),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0):(e=Zt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++),e&&(kt(t,!1),t.strm.avail_out===0))return wt}return t.insert=0,r===xt?(kt(t,!0),t.strm.avail_out===0?Kt:ee):t.sym_next&&(kt(t,!1),t.strm.avail_out===0)?wt:te},Ji=(t,r)=>{let e;for(;;){if(t.lookahead===0&&(ne(t),t.lookahead===0)){if(r===Lt)return wt;break}if(t.match_length=0,e=Zt(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,e&&(kt(t,!1),t.strm.avail_out===0))return wt}return t.insert=0,r===xt?(kt(t,!0),t.strm.avail_out===0?Kt:ee):t.sym_next&&(kt(t,!1),t.strm.avail_out===0)?wt:te};function Dt(t,r,e,s,i){this.good_length=t,this.max_lazy=r,this.nice_length=e,this.max_chain=s,this.func=i}const ge=[new Dt(0,0,0,0,Qn),new Dt(4,4,8,4,mn),new Dt(4,5,16,8,mn),new Dt(4,6,32,32,mn),new Dt(4,4,16,16,re),new Dt(8,16,32,32,re),new Dt(8,16,128,128,re),new Dt(8,32,128,256,re),new Dt(32,128,258,1024,re),new Dt(32,258,258,4096,re)],Vi=t=>{t.window_size=2*t.w_size,$t(t.head),t.max_lazy_match=ge[t.level].max_lazy,t.good_match=ge[t.level].good_length,t.nice_match=ge[t.level].nice_length,t.max_chain_length=ge[t.level].max_chain,t.strstart=0,t.block_start=0,t.lookahead=0,t.insert=0,t.match_length=t.prev_length=it-1,t.match_available=0,t.ins_h=0};function Qi(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=Ne,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.legacy_hash=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new Uint16Array(Wi*2),this.dyn_dtree=new Uint16Array((2*ji+1)*2),this.bl_tree=new Uint16Array((2*Hi+1)*2),$t(this.dyn_ltree),$t(this.dyn_dtree),$t(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new Uint16Array(Ki+1),this.heap=new Uint16Array(2*ln+1),$t(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new Uint16Array(2*ln+1),$t(this.depth),this.sym_buf=0,this.lit_bufsize=0,this.sym_next=0,this.sym_end=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}const be=t=>{if(!t)return 1;const r=t.state;return!r||r.strm!==t||r.status!==Qt&&r.status!==fn&&r.status!==dn&&r.status!==hn&&r.status!==cn&&r.status!==un&&r.status!==Wt&&r.status!==pe?1:0},tr=t=>{if(be(t))return Gt(t,Rt);t.total_in=t.total_out=0,t.data_type=Zi;const r=t.state;return r.pending=0,r.pending_out=0,r.wrap<0&&(r.wrap=-r.wrap),r.status=r.wrap===2?fn:r.wrap?Qt:Wt,t.adler=r.wrap===2?0:1,r.last_flush=-2,zi(r),mt},er=t=>{const r=tr(t);return r===mt&&Vi(t.state),r},ta=(t,r)=>be(t)||t.state.wrap!==2?Rt:(t.state.gzhead=r,mt),nr=(t,r,e,s,i,n,o)=>{if(!t)return Rt;let a=1;if(r===Ni&&(r=6),s<0?(a=0,s=-s):s>15&&(a=2,s-=16),i<1||i>Li||e!==Ne||s<8||s>15||r<0||r>9||n<0||n>Ui||s===8&&a!==1)return Gt(t,Rt);s===8&&(s=9);const h=new Qi;return t.state=h,h.strm=t,h.status=Qt,h.wrap=a,h.gzhead=null,h.w_bits=s,h.w_size=1<<h.w_bits,h.w_mask=h.w_size-1,h.legacy_hash=o?1:0,h.hash_bits=i+7,!h.legacy_hash&&h.hash_bits<15&&(h.hash_bits=15),h.hash_size=1<<h.hash_bits,h.hash_mask=h.hash_size-1,h.hash_shift=~~((h.hash_bits+it-1)/it),h.window=new Uint8Array(h.w_size*2),h.head=new Uint16Array(h.hash_size),h.prev=new Uint16Array(h.w_size),h.lit_bufsize=1<<i+6,h.pending_buf_size=h.lit_bufsize*4,h.pending_buf=new Uint8Array(h.pending_buf_size),h.sym_buf=h.lit_bufsize,h.sym_end=(h.lit_bufsize-1)*3,h.level=r,h.strategy=n,h.method=e,er(t)},ea=(t,r)=>nr(t,r,Ne,Mi,$i,Pi),na=(t,r)=>{if(be(t)||r>Xn||r<0)return t?Gt(t,Rt):Rt;const e=t.state;if(!t.output||t.avail_in!==0&&!t.input||e.status===pe&&r!==xt)return Gt(t,t.avail_out===0?on:Rt);const s=e.last_flush;if(e.last_flush=r,e.pending!==0){if(vt(t),t.avail_out===0)return e.last_flush=-1,mt}else if(t.avail_in===0&&Jn(r)<=Jn(s)&&r!==xt)return Gt(t,on);if(e.status===pe&&t.avail_in!==0)return Gt(t,on);if(e.status===Qt&&e.wrap===0&&(e.status=Wt),e.status===Qt){let i=Ne+(e.w_bits-8<<4)<<8,n=-1;if(e.strategy>=Oe||e.level<2?n=0:e.level<6?n=1:e.level===6?n=2:n=3,i|=n<<6,e.strstart!==0&&(i|=Gi),i+=31-i%31,me(e,i),e.strstart!==0&&(me(e,t.adler>>>16),me(e,t.adler&65535)),t.adler=1,e.status=Wt,vt(t),e.pending!==0)return e.last_flush=-1,mt}if(e.status===fn){if(t.adler=0,st(e,31),st(e,139),st(e,8),e.gzhead)st(e,(e.gzhead.text?1:0)+(e.gzhead.hcrc?2:0)+(e.gzhead.extra?4:0)+(e.gzhead.name?8:0)+(e.gzhead.comment?16:0)),st(e,e.gzhead.time&255),st(e,e.gzhead.time>>8&255),st(e,e.gzhead.time>>16&255),st(e,e.gzhead.time>>24&255),st(e,e.level===9?2:e.strategy>=Oe||e.level<2?4:0),st(e,e.gzhead.os&255),e.gzhead.extra&&e.gzhead.extra.length&&(st(e,e.gzhead.extra.length&255),st(e,e.gzhead.extra.length>>8&255)),e.gzhead.hcrc&&(t.adler=pt(t.adler,e.pending_buf,e.pending,0)),e.gzindex=0,e.status=dn;else if(st(e,0),st(e,0),st(e,0),st(e,0),st(e,0),st(e,e.level===9?2:e.strategy>=Oe||e.level<2?4:0),st(e,Yi),e.status=Wt,vt(t),e.pending!==0)return e.last_flush=-1,mt}if(e.status===dn){if(e.gzhead.extra){let i=e.pending,n=(e.gzhead.extra.length&65535)-e.gzindex;for(;e.pending+n>e.pending_buf_size;){let a=e.pending_buf_size-e.pending;if(e.pending_buf.set(e.gzhead.extra.subarray(e.gzindex,e.gzindex+a),e.pending),e.pending=e.pending_buf_size,e.gzhead.hcrc&&e.pending>i&&(t.adler=pt(t.adler,e.pending_buf,e.pending-i,i)),e.gzindex+=a,vt(t),e.pending!==0)return e.last_flush=-1,mt;i=0,n-=a}let o=new Uint8Array(e.gzhead.extra);e.pending_buf.set(o.subarray(e.gzindex,e.gzindex+n),e.pending),e.pending+=n,e.gzhead.hcrc&&e.pending>i&&(t.adler=pt(t.adler,e.pending_buf,e.pending-i,i)),e.gzindex=0}e.status=hn}if(e.status===hn){if(e.gzhead.name){let i=e.pending,n;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>i&&(t.adler=pt(t.adler,e.pending_buf,e.pending-i,i)),vt(t),e.pending!==0)return e.last_flush=-1,mt;i=0}e.gzindex<e.gzhead.name.length?n=e.gzhead.name.charCodeAt(e.gzindex++)&255:n=0,st(e,n)}while(n!==0);e.gzhead.hcrc&&e.pending>i&&(t.adler=pt(t.adler,e.pending_buf,e.pending-i,i)),e.gzindex=0}e.status=cn}if(e.status===cn){if(e.gzhead.comment){let i=e.pending,n;do{if(e.pending===e.pending_buf_size){if(e.gzhead.hcrc&&e.pending>i&&(t.adler=pt(t.adler,e.pending_buf,e.pending-i,i)),vt(t),e.pending!==0)return e.last_flush=-1,mt;i=0}e.gzindex<e.gzhead.comment.length?n=e.gzhead.comment.charCodeAt(e.gzindex++)&255:n=0,st(e,n)}while(n!==0);e.gzhead.hcrc&&e.pending>i&&(t.adler=pt(t.adler,e.pending_buf,e.pending-i,i))}e.status=un}if(e.status===un){if(e.gzhead.hcrc){if(e.pending+2>e.pending_buf_size&&(vt(t),e.pending!==0))return e.last_flush=-1,mt;st(e,t.adler&255),st(e,t.adler>>8&255),t.adler=0}if(e.status=Wt,vt(t),e.pending!==0)return e.last_flush=-1,mt}if(t.avail_in!==0||e.lookahead!==0||r!==Lt&&e.status!==pe){let i=e.level===0?Qn(e,r):e.strategy===Oe?Ji(e,r):e.strategy===Fi?qi(e,r):ge[e.level].func(e,r);if((i===Kt||i===ee)&&(e.status=pe),i===wt||i===Kt)return t.avail_out===0&&(e.last_flush=-1),mt;if(i===te&&(r===Ti?Ri(e):r!==Xn&&(sn(e,0,0,!1),r===Di&&($t(e.head),e.lookahead===0&&(e.strstart=0,e.block_start=0,e.insert=0))),vt(t),t.avail_out===0))return e.last_flush=-1,mt}return r!==xt?mt:e.wrap<=0?qn:(e.wrap===2?(st(e,t.adler&255),st(e,t.adler>>8&255),st(e,t.adler>>16&255),st(e,t.adler>>24&255),st(e,t.total_in&255),st(e,t.total_in>>8&255),st(e,t.total_in>>16&255),st(e,t.total_in>>24&255)):(me(e,t.adler>>>16),me(e,t.adler&65535)),vt(t),e.wrap>0&&(e.wrap=-e.wrap),e.pending!==0?mt:qn)},ra=t=>{if(be(t))return Rt;const r=t.state.status;return t.state=null,r===Wt?Gt(t,Oi):mt},ia=(t,r)=>{let e=r.length;if(be(t))return Rt;const s=t.state,i=s.wrap;if(i===2||i===1&&s.status!==Qt||s.lookahead)return Rt;if(i===1&&(t.adler=ue(t.adler,r,e,0)),s.wrap=0,e>=s.w_size){i===0&&($t(s.head),s.strstart=0,s.block_start=0,s.insert=0);let h=new Uint8Array(s.w_size);h.set(r.subarray(e-s.w_size,e),0),r=h,e=s.w_size}const n=t.avail_in,o=t.next_in,a=t.input;for(t.avail_in=e,t.next_in=0,t.input=r,ne(s);s.lookahead>=it;){let h=s.strstart,f=s.lookahead-(it-1);do Yt(s,h),h++;while(--f);s.strstart=h,s.lookahead=it-1,ne(s)}return s.strstart+=s.lookahead,s.block_start=s.strstart,s.insert=s.lookahead,s.lookahead=0,s.match_length=s.prev_length=it-1,s.match_available=0,t.next_in=o,t.input=a,t.avail_in=n,s.wrap=i,mt};var aa=ea,sa=nr,oa=er,la=tr,fa=ta,da=na,ha=ra,ca=ia,ua="pako deflate (from Nodeca project)",we={deflateInit:aa,deflateInit2:sa,deflateReset:oa,deflateResetKeep:la,deflateSetHeader:fa,deflate:da,deflateEnd:ha,deflateSetDictionary:ca,deflateInfo:ua};const _a=(t,r)=>Object.prototype.hasOwnProperty.call(t,r);var pa=function(t){const r=Array.prototype.slice.call(arguments,1);for(;r.length;){const e=r.shift();if(e){if(typeof e!="object")throw new TypeError(e+"must be non-object");for(const s in e)_a(e,s)&&(t[s]=e[s])}}return t},ma=t=>{let r=0;for(let s=0,i=t.length;s<i;s++)r+=t[s].length;const e=new Uint8Array(r);for(let s=0,i=0,n=t.length;s<n;s++){let o=t[s];e.set(o,i),i+=o.length}return e},Be={assign:pa,flattenChunks:ma};let rr=!0;try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{rr=!1}const ye=new Uint8Array(256);for(let t=0;t<256;t++)ye[t]=t>=252?6:t>=248?5:t>=240?4:t>=224?3:t>=192?2:1;ye[254]=ye[255]=1;var ga=t=>{if(typeof TextEncoder=="function"&&TextEncoder.prototype.encode)return new TextEncoder().encode(t);let r,e,s,i,n,o=t.length,a=0;for(i=0;i<o;i++)e=t.charCodeAt(i),(e&64512)===55296&&i+1<o&&(s=t.charCodeAt(i+1),(s&64512)===56320&&(e=65536+(e-55296<<10)+(s-56320),i++)),a+=e<128?1:e<2048?2:e<65536?3:4;for(r=new Uint8Array(a),n=0,i=0;n<a;i++)e=t.charCodeAt(i),(e&64512)===55296&&i+1<o&&(s=t.charCodeAt(i+1),(s&64512)===56320&&(e=65536+(e-55296<<10)+(s-56320),i++)),e<128?r[n++]=e:e<2048?(r[n++]=192|e>>>6,r[n++]=128|e&63):e<65536?(r[n++]=224|e>>>12,r[n++]=128|e>>>6&63,r[n++]=128|e&63):(r[n++]=240|e>>>18,r[n++]=128|e>>>12&63,r[n++]=128|e>>>6&63,r[n++]=128|e&63);return r};const ba=(t,r)=>{if(r<65534&&t.subarray&&rr)return String.fromCharCode.apply(null,t.length===r?t:t.subarray(0,r));let e="";for(let s=0;s<r;s++)e+=String.fromCharCode(t[s]);return e};var wa=(t,r)=>{const e=r||t.length;if(typeof TextDecoder=="function"&&TextDecoder.prototype.decode)return new TextDecoder().decode(t.subarray(0,r));let s,i;const n=new Array(e*2);for(i=0,s=0;s<e;){let o=t[s++];if(o<128){n[i++]=o;continue}let a=ye[o];if(a>4){n[i++]=65533,s+=a-1;continue}for(o&=a===2?31:a===3?15:7;a>1&&s<e;)o=o<<6|t[s++]&63,a--;if(a>1){n[i++]=65533;continue}o<65536?n[i++]=o:(o-=65536,n[i++]=55296|o>>10&1023,n[i++]=56320|o&1023)}return ba(n,i)},ya=(t,r)=>{r=r||t.length,r>t.length&&(r=t.length);let e=r-1;for(;e>=0&&(t[e]&192)===128;)e--;return e<0||e===0?r:e+ye[t[e]]>r?e:r},ve={string2buf:ga,buf2string:wa,utf8border:ya};function va(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}var ir=va;const ar=Object.prototype.toString,{Z_NO_FLUSH:ka,Z_SYNC_FLUSH:xa,Z_FULL_FLUSH:Sa,Z_FINISH:Aa,Z_OK:Fe,Z_STREAM_END:Ea,Z_DEFAULT_COMPRESSION:Ia,Z_DEFAULT_STRATEGY:za,Z_DEFLATED:Ca}=_e,Ra={level:Ia,method:Ca,chunkSize:16384,windowBits:15,memLevel:8,strategy:za,legacyHash:!0};function ke(t){this.options=Be.assign({},Ra,t||{});let r=this.options;r.raw&&r.windowBits>0?r.windowBits=-r.windowBits:r.gzip&&r.windowBits>0&&r.windowBits<16&&(r.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new ir,this.strm.avail_out=0;let e=we.deflateInit2(this.strm,r.level,r.method,r.windowBits,r.memLevel,r.strategy,r.legacyHash);if(e!==Fe)throw new Error(Ht[e]);if(r.header&&we.deflateSetHeader(this.strm,r.header),r.dictionary){let s;if(typeof r.dictionary=="string"?s=ve.string2buf(r.dictionary):ar.call(r.dictionary)==="[object ArrayBuffer]"?s=new Uint8Array(r.dictionary):s=r.dictionary,e=we.deflateSetDictionary(this.strm,s),e!==Fe)throw new Error(Ht[e]);this._dict_set=!0}}ke.prototype.push=function(t,r){const e=this.strm,s=this.options.chunkSize;let i,n;if(this.ended)return!1;for(r===~~r?n=r:n=r===!0?Aa:ka,typeof t=="string"?e.input=ve.string2buf(t):ar.call(t)==="[object ArrayBuffer]"?e.input=new Uint8Array(t):e.input=t,e.next_in=0,e.avail_in=e.input.length;;){if(e.avail_out===0&&(e.output=new Uint8Array(s),e.next_out=0,e.avail_out=s),(n===xa||n===Sa)&&e.avail_out<=6){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(i=we.deflate(e,n),i===Ea)return e.next_out>0&&this.onData(e.output.subarray(0,e.next_out)),i=we.deflateEnd(this.strm),this.onEnd(i),this.ended=!0,i===Fe;if(e.avail_out===0){this.onData(e.output);continue}if(n>0&&e.next_out>0){this.onData(e.output.subarray(0,e.next_out)),e.avail_out=0;continue}if(e.avail_in===0)break}return!0},ke.prototype.onData=function(t){this.chunks.push(t)},ke.prototype.onEnd=function(t){t===Fe&&(this.result=Be.flattenChunks(this.chunks)),this.chunks=[],this.err=t,this.msg=this.strm.msg};function gn(t,r){const e=new ke(r);if(e.push(t,!0),e.err)throw e.msg||Ht[e.err];return e.result}function Ta(t,r){return r=r||{},r.raw=!0,gn(t,r)}function Da(t,r){return r=r||{},r.gzip=!0,gn(t,r)}var Oa=ke,Na=gn,Ba=Ta,Fa=Da,Ua={Deflate:Oa,deflate:Na,deflateRaw:Ba,gzip:Fa};const Ue=16209,Pa=16191;var Za=function(r,e){let s,i,n,o,a,h,f,c,k,b,d,g,_,m,p,v,x,S,I,B,R,U,T,F;const j=r.state;s=r.next_in,T=r.input,i=s+(r.avail_in-5),n=r.next_out,F=r.output,o=n-(e-r.avail_out),a=n+(r.avail_out-257),h=j.dmax,f=j.wsize,c=j.whave,k=j.wnext,b=j.window,d=j.hold,g=j.bits,_=j.lencode,m=j.distcode,p=(1<<j.lenbits)-1,v=(1<<j.distbits)-1;t:do{g<15&&(d+=T[s++]<<g,g+=8,d+=T[s++]<<g,g+=8),x=_[d&p];e:for(;;){if(S=x>>>24,d>>>=S,g-=S,S=x>>>16&255,S===0)F[n++]=x&65535;else if(S&16){I=x&65535,S&=15,S&&(g<S&&(d+=T[s++]<<g,g+=8),I+=d&(1<<S)-1,d>>>=S,g-=S),g<15&&(d+=T[s++]<<g,g+=8,d+=T[s++]<<g,g+=8),x=m[d&v];n:for(;;){if(S=x>>>24,d>>>=S,g-=S,S=x>>>16&255,S&16){if(B=x&65535,S&=15,g<S&&(d+=T[s++]<<g,g+=8,g<S&&(d+=T[s++]<<g,g+=8)),B+=d&(1<<S)-1,B>h){r.msg="invalid distance too far back",j.mode=Ue;break t}if(d>>>=S,g-=S,S=n-o,B>S){if(S=B-S,S>c&&j.sane){r.msg="invalid distance too far back",j.mode=Ue;break t}if(R=0,U=b,k===0){if(R+=f-S,S<I){I-=S;do F[n++]=b[R++];while(--S);R=n-B,U=F}}else if(k<S){if(R+=f+k-S,S-=k,S<I){I-=S;do F[n++]=b[R++];while(--S);if(R=0,k<I){S=k,I-=S;do F[n++]=b[R++];while(--S);R=n-B,U=F}}}else if(R+=k-S,S<I){I-=S;do F[n++]=b[R++];while(--S);R=n-B,U=F}for(;I>2;)F[n++]=U[R++],F[n++]=U[R++],F[n++]=U[R++],I-=3;I&&(F[n++]=U[R++],I>1&&(F[n++]=U[R++]))}else{R=n-B;do F[n++]=F[R++],F[n++]=F[R++],F[n++]=F[R++],I-=3;while(I>2);I&&(F[n++]=F[R++],I>1&&(F[n++]=F[R++]))}}else if((S&64)===0){x=m[(x&65535)+(d&(1<<S)-1)];continue n}else{r.msg="invalid distance code",j.mode=Ue;break t}break}}else if((S&64)===0){x=_[(x&65535)+(d&(1<<S)-1)];continue e}else if(S&32){j.mode=Pa;break t}else{r.msg="invalid literal/length code",j.mode=Ue;break t}break}}while(s<i&&n<a);I=g>>3,s-=I,g-=I<<3,d&=(1<<g)-1,r.next_in=s,r.next_out=n,r.avail_in=s<i?5+(i-s):5-(s-i),r.avail_out=n<a?257+(a-n):257-(n-a),j.hold=d,j.bits=g};const ie=15,sr=852,or=592,lr=0,bn=1,fr=2,La=new Uint16Array([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0]),Ma=new Uint8Array([16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,199,75]),$a=new Uint16Array([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0]),ja=new Uint8Array([16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64]);var xe=(t,r,e,s,i,n,o,a)=>{const h=a.bits;let f=0,c=0,k=0,b=0,d=0,g=0,_=0,m=0,p=0,v=0,x,S,I,B,R,U=null,T;const F=new Uint16Array(ie+1),j=new Uint16Array(ie+1);let A=null,P,u,Z;for(f=0;f<=ie;f++)F[f]=0;for(c=0;c<s;c++)F[r[e+c]]++;for(d=h,b=ie;b>=1&&F[b]===0;b--);if(d>b&&(d=b),b===0)return i[n++]=1<<24|64<<16|0,i[n++]=1<<24|64<<16|0,a.bits=1,0;for(k=1;k<b&&F[k]===0;k++);for(d<k&&(d=k),m=1,f=1;f<=ie;f++)if(m<<=1,m-=F[f],m<0)return-1;if(m>0&&(t===lr||b!==1))return-1;for(j[1]=0,f=1;f<ie;f++)j[f+1]=j[f]+F[f];for(c=0;c<s;c++)r[e+c]!==0&&(o[j[r[e+c]]++]=c);if(t===lr?(U=A=o,T=20):t===bn?(U=La,A=Ma,T=257):(U=$a,A=ja,T=0),v=0,c=0,f=k,R=n,g=d,_=0,I=-1,p=1<<d,B=p-1,t===bn&&p>sr||t===fr&&p>or)return 1;for(;;){P=f-_,o[c]+1<T?(u=0,Z=o[c]):o[c]>=T?(u=A[o[c]-T],Z=U[o[c]-T]):(u=96,Z=0),x=1<<f-_,S=1<<g,k=S;do S-=x,i[R+(v>>_)+S]=P<<24|u<<16|Z|0;while(S!==0);for(x=1<<f-1;v&x;)x>>=1;if(x!==0?(v&=x-1,v+=x):v=0,c++,--F[f]===0){if(f===b)break;f=r[e+o[c]]}if(f>d&&(v&B)!==I){for(_===0&&(_=d),R+=k,g=f-_,m=1<<g;g+_<b&&(m-=F[g+_],!(m<=0));)g++,m<<=1;if(p+=1<<g,t===bn&&p>sr||t===fr&&p>or)return 1;I=v&B,i[I]=d<<24|g<<16|R-n|0}}return v!==0&&(i[R+v]=f-_<<24|64<<16|0),a.bits=d,0};const Ha=0,dr=1,hr=2,{Z_FINISH:cr,Z_BLOCK:Wa,Z_TREES:Pe,Z_OK:Xt,Z_STREAM_END:Ka,Z_NEED_DICT:Ga,Z_STREAM_ERROR:St,Z_DATA_ERROR:ur,Z_MEM_ERROR:_r,Z_BUF_ERROR:Ya,Z_DEFLATED:pr}=_e,Ze=16180,mr=16181,gr=16182,br=16183,wr=16184,yr=16185,vr=16186,kr=16187,xr=16188,Sr=16189,Le=16190,Ft=16191,wn=16192,Ar=16193,yn=16194,Er=16195,Ir=16196,zr=16197,Cr=16198,Me=16199,$e=16200,Rr=16201,Tr=16202,Dr=16203,Or=16204,Nr=16205,vn=16206,Br=16207,Fr=16208,ft=16209,Ur=16210,Pr=16211,Xa=852,qa=592,Ja=15,Zr=t=>(t>>>24&255)+(t>>>8&65280)+((t&65280)<<8)+((t&255)<<24);function Va(){this.strm=null,this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Uint16Array(320),this.work=new Uint16Array(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}const qt=t=>{if(!t)return 1;const r=t.state;return!r||r.strm!==t||r.mode<Ze||r.mode>Pr?1:0},Lr=t=>{if(qt(t))return St;const r=t.state;return t.total_in=t.total_out=r.total=0,t.msg="",r.wrap&&(t.adler=r.wrap&1),r.mode=Ze,r.last=0,r.havedict=0,r.flags=-1,r.dmax=32768,r.head=null,r.hold=0,r.bits=0,r.lencode=r.lendyn=new Int32Array(Xa),r.distcode=r.distdyn=new Int32Array(qa),r.sane=1,r.back=-1,Xt},Mr=t=>{if(qt(t))return St;const r=t.state;return r.wsize=0,r.whave=0,r.wnext=0,Lr(t)},$r=(t,r)=>{let e;if(qt(t))return St;const s=t.state;return r<0?(e=0,r=-r):(e=(r>>4)+5,r<48&&(r&=15)),r&&(r<8||r>15)?St:(s.window!==null&&s.wbits!==r&&(s.window=null),s.wrap=e,s.wbits=r,Mr(t))},jr=(t,r)=>{if(!t)return St;const e=new Va;t.state=e,e.strm=t,e.window=null,e.mode=Ze;const s=$r(t,r);return s!==Xt&&(t.state=null),s},Qa=t=>jr(t,Ja);let Hr=!0,kn,xn;const ts=t=>{if(Hr){kn=new Int32Array(512),xn=new Int32Array(32);let r=0;for(;r<144;)t.lens[r++]=8;for(;r<256;)t.lens[r++]=9;for(;r<280;)t.lens[r++]=7;for(;r<288;)t.lens[r++]=8;for(xe(dr,t.lens,0,288,kn,0,t.work,{bits:9}),r=0;r<32;)t.lens[r++]=5;xe(hr,t.lens,0,32,xn,0,t.work,{bits:5}),Hr=!1}t.lencode=kn,t.lenbits=9,t.distcode=xn,t.distbits=5},Wr=(t,r,e,s)=>{let i;const n=t.state;return n.window===null&&(n.window=new Uint8Array(1<<n.wbits)),n.wsize===0&&(n.wsize=1<<n.wbits,n.wnext=0,n.whave=0),s>=n.wsize?(n.window.set(r.subarray(e-n.wsize,e),0),n.wnext=0,n.whave=n.wsize):(i=n.wsize-n.wnext,i>s&&(i=s),n.window.set(r.subarray(e-s,e-s+i),n.wnext),s-=i,s?(n.window.set(r.subarray(e-s,e),0),n.wnext=s,n.whave=n.wsize):(n.wnext+=i,n.wnext===n.wsize&&(n.wnext=0),n.whave<n.wsize&&(n.whave+=i))),0},es=(t,r)=>{let e,s,i,n,o,a,h,f,c,k,b,d,g,_,m=0,p,v,x,S,I,B,R,U;const T=new Uint8Array(4);let F,j;const A=new Uint8Array([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]);if(qt(t)||!t.output||!t.input&&t.avail_in!==0)return St;e=t.state,e.mode===Ft&&(e.mode=wn),o=t.next_out,i=t.output,h=t.avail_out,n=t.next_in,s=t.input,a=t.avail_in,f=e.hold,c=e.bits,k=a,b=h,U=Xt;t:for(;;)switch(e.mode){case Ze:if(e.wrap===0){e.mode=wn;break}for(;c<16;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(e.wrap&2&&f===35615){e.wbits===0&&(e.wbits=15),e.check=0,T[0]=f&255,T[1]=f>>>8&255,e.check=pt(e.check,T,2,0),f=0,c=0,e.mode=mr;break}if(e.head&&(e.head.done=!1),!(e.wrap&1)||(((f&255)<<8)+(f>>8))%31){t.msg="incorrect header check",e.mode=ft;break}if((f&15)!==pr){t.msg="unknown compression method",e.mode=ft;break}if(f>>>=4,c-=4,R=(f&15)+8,e.wbits===0&&(e.wbits=R),R>15||R>e.wbits){t.msg="invalid window size",e.mode=ft;break}e.dmax=1<<e.wbits,e.flags=0,t.adler=e.check=1,e.mode=f&512?Sr:Ft,f=0,c=0;break;case mr:for(;c<16;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(e.flags=f,(e.flags&255)!==pr){t.msg="unknown compression method",e.mode=ft;break}if(e.flags&57344){t.msg="unknown header flags set",e.mode=ft;break}e.head&&(e.head.text=f>>8&1),e.flags&512&&e.wrap&4&&(T[0]=f&255,T[1]=f>>>8&255,e.check=pt(e.check,T,2,0)),f=0,c=0,e.mode=gr;case gr:for(;c<32;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}e.head&&(e.head.time=f),e.flags&512&&e.wrap&4&&(T[0]=f&255,T[1]=f>>>8&255,T[2]=f>>>16&255,T[3]=f>>>24&255,e.check=pt(e.check,T,4,0)),f=0,c=0,e.mode=br;case br:for(;c<16;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}e.head&&(e.head.xflags=f&255,e.head.os=f>>8),e.flags&512&&e.wrap&4&&(T[0]=f&255,T[1]=f>>>8&255,e.check=pt(e.check,T,2,0)),f=0,c=0,e.mode=wr;case wr:if(e.flags&1024){for(;c<16;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}e.length=f,e.head&&(e.head.extra_len=f),e.flags&512&&e.wrap&4&&(T[0]=f&255,T[1]=f>>>8&255,e.check=pt(e.check,T,2,0)),f=0,c=0}else e.head&&(e.head.extra=null);e.mode=yr;case yr:if(e.flags&1024&&(d=e.length,d>a&&(d=a),d&&(e.head&&(R=e.head.extra_len-e.length,e.head.extra||(e.head.extra=new Uint8Array(e.head.extra_len)),e.head.extra.set(s.subarray(n,n+d),R)),e.flags&512&&e.wrap&4&&(e.check=pt(e.check,s,d,n)),a-=d,n+=d,e.length-=d),e.length))break t;e.length=0,e.mode=vr;case vr:if(e.flags&2048){if(a===0)break t;d=0;do R=s[n+d++],e.head&&R&&e.length<65536&&(e.head.name+=String.fromCharCode(R));while(R&&d<a);if(e.flags&512&&e.wrap&4&&(e.check=pt(e.check,s,d,n)),a-=d,n+=d,R)break t}else e.head&&(e.head.name=null);e.length=0,e.mode=kr;case kr:if(e.flags&4096){if(a===0)break t;d=0;do R=s[n+d++],e.head&&R&&e.length<65536&&(e.head.comment+=String.fromCharCode(R));while(R&&d<a);if(e.flags&512&&e.wrap&4&&(e.check=pt(e.check,s,d,n)),a-=d,n+=d,R)break t}else e.head&&(e.head.comment=null);e.mode=xr;case xr:if(e.flags&512){for(;c<16;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(e.wrap&4&&f!==(e.check&65535)){t.msg="header crc mismatch",e.mode=ft;break}f=0,c=0}e.head&&(e.head.hcrc=e.flags>>9&1,e.head.done=!0),t.adler=e.check=0,e.mode=Ft;break;case Sr:for(;c<32;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}t.adler=e.check=Zr(f),f=0,c=0,e.mode=Le;case Le:if(e.havedict===0)return t.next_out=o,t.avail_out=h,t.next_in=n,t.avail_in=a,e.hold=f,e.bits=c,Ga;t.adler=e.check=1,e.mode=Ft;case Ft:if(r===Wa||r===Pe)break t;case wn:if(e.last){f>>>=c&7,c-=c&7,e.mode=vn;break}for(;c<3;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}switch(e.last=f&1,f>>>=1,c-=1,f&3){case 0:e.mode=Ar;break;case 1:if(ts(e),e.mode=Me,r===Pe){f>>>=2,c-=2;break t}break;case 2:e.mode=Ir;break;case 3:t.msg="invalid block type",e.mode=ft}f>>>=2,c-=2;break;case Ar:for(f>>>=c&7,c-=c&7;c<32;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if((f&65535)!==(f>>>16^65535)){t.msg="invalid stored block lengths",e.mode=ft;break}if(e.length=f&65535,f=0,c=0,e.mode=yn,r===Pe)break t;case yn:e.mode=Er;case Er:if(d=e.length,d){if(d>a&&(d=a),d>h&&(d=h),d===0)break t;i.set(s.subarray(n,n+d),o),a-=d,n+=d,h-=d,o+=d,e.length-=d;break}e.mode=Ft;break;case Ir:for(;c<14;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(e.nlen=(f&31)+257,f>>>=5,c-=5,e.ndist=(f&31)+1,f>>>=5,c-=5,e.ncode=(f&15)+4,f>>>=4,c-=4,e.nlen>286||e.ndist>30){t.msg="too many length or distance symbols",e.mode=ft;break}e.have=0,e.mode=zr;case zr:for(;e.have<e.ncode;){for(;c<3;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}e.lens[A[e.have++]]=f&7,f>>>=3,c-=3}for(;e.have<19;)e.lens[A[e.have++]]=0;if(e.lencode=e.lendyn,e.lenbits=7,F={bits:e.lenbits},U=xe(Ha,e.lens,0,19,e.lencode,0,e.work,F),e.lenbits=F.bits,U){t.msg="invalid code lengths set",e.mode=ft;break}e.have=0,e.mode=Cr;case Cr:for(;e.have<e.nlen+e.ndist;){for(;m=e.lencode[f&(1<<e.lenbits)-1],p=m>>>24,v=m>>>16&255,x=m&65535,!(p<=c);){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(x<16)f>>>=p,c-=p,e.lens[e.have++]=x;else{if(x===16){for(j=p+2;c<j;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(f>>>=p,c-=p,e.have===0){t.msg="invalid bit length repeat",e.mode=ft;break}R=e.lens[e.have-1],d=3+(f&3),f>>>=2,c-=2}else if(x===17){for(j=p+3;c<j;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}f>>>=p,c-=p,R=0,d=3+(f&7),f>>>=3,c-=3}else{for(j=p+7;c<j;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}f>>>=p,c-=p,R=0,d=11+(f&127),f>>>=7,c-=7}if(e.have+d>e.nlen+e.ndist){t.msg="invalid bit length repeat",e.mode=ft;break}for(;d--;)e.lens[e.have++]=R}}if(e.mode===ft)break;if(e.lens[256]===0){t.msg="invalid code -- missing end-of-block",e.mode=ft;break}if(e.lenbits=9,F={bits:e.lenbits},U=xe(dr,e.lens,0,e.nlen,e.lencode,0,e.work,F),e.lenbits=F.bits,U){t.msg="invalid literal/lengths set",e.mode=ft;break}if(e.distbits=6,e.distcode=e.distdyn,F={bits:e.distbits},U=xe(hr,e.lens,e.nlen,e.ndist,e.distcode,0,e.work,F),e.distbits=F.bits,U){t.msg="invalid distances set",e.mode=ft;break}if(e.mode=Me,r===Pe)break t;case Me:e.mode=$e;case $e:if(a>=6&&h>=258){t.next_out=o,t.avail_out=h,t.next_in=n,t.avail_in=a,e.hold=f,e.bits=c,Za(t,b),o=t.next_out,i=t.output,h=t.avail_out,n=t.next_in,s=t.input,a=t.avail_in,f=e.hold,c=e.bits,e.mode===Ft&&(e.back=-1);break}for(e.back=0;m=e.lencode[f&(1<<e.lenbits)-1],p=m>>>24,v=m>>>16&255,x=m&65535,!(p<=c);){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(v&&(v&240)===0){for(S=p,I=v,B=x;m=e.lencode[B+((f&(1<<S+I)-1)>>S)],p=m>>>24,v=m>>>16&255,x=m&65535,!(S+p<=c);){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}f>>>=S,c-=S,e.back+=S}if(f>>>=p,c-=p,e.back+=p,e.length=x,v===0){e.mode=Nr;break}if(v&32){e.back=-1,e.mode=Ft;break}if(v&64){t.msg="invalid literal/length code",e.mode=ft;break}e.extra=v&15,e.mode=Rr;case Rr:if(e.extra){for(j=e.extra;c<j;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}e.length+=f&(1<<e.extra)-1,f>>>=e.extra,c-=e.extra,e.back+=e.extra}e.was=e.length,e.mode=Tr;case Tr:for(;m=e.distcode[f&(1<<e.distbits)-1],p=m>>>24,v=m>>>16&255,x=m&65535,!(p<=c);){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if((v&240)===0){for(S=p,I=v,B=x;m=e.distcode[B+((f&(1<<S+I)-1)>>S)],p=m>>>24,v=m>>>16&255,x=m&65535,!(S+p<=c);){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}f>>>=S,c-=S,e.back+=S}if(f>>>=p,c-=p,e.back+=p,v&64){t.msg="invalid distance code",e.mode=ft;break}e.offset=x,e.extra=v&15,e.mode=Dr;case Dr:if(e.extra){for(j=e.extra;c<j;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}e.offset+=f&(1<<e.extra)-1,f>>>=e.extra,c-=e.extra,e.back+=e.extra}if(e.offset>e.dmax){t.msg="invalid distance too far back",e.mode=ft;break}e.mode=Or;case Or:if(h===0)break t;if(d=b-h,e.offset>d){if(d=e.offset-d,d>e.whave&&e.sane){t.msg="invalid distance too far back",e.mode=ft;break}d>e.wnext?(d-=e.wnext,g=e.wsize-d):g=e.wnext-d,d>e.length&&(d=e.length),_=e.window}else _=i,g=o-e.offset,d=e.length;d>h&&(d=h),h-=d,e.length-=d;do i[o++]=_[g++];while(--d);e.length===0&&(e.mode=$e);break;case Nr:if(h===0)break t;i[o++]=e.length,h--,e.mode=$e;break;case vn:if(e.wrap){for(;c<32;){if(a===0)break t;a--,f|=s[n++]<<c,c+=8}if(b-=h,t.total_out+=b,e.total+=b,e.wrap&4&&b&&(t.adler=e.check=e.flags?pt(e.check,i,b,o-b):ue(e.check,i,b,o-b)),b=h,e.wrap&4&&(e.flags?f:Zr(f))!==e.check){t.msg="incorrect data check",e.mode=ft;break}f=0,c=0}e.mode=Br;case Br:if(e.wrap&&e.flags){for(;c<32;){if(a===0)break t;a--,f+=s[n++]<<c,c+=8}if(e.wrap&4&&f!==(e.total&4294967295)){t.msg="incorrect length check",e.mode=ft;break}f=0,c=0}e.mode=Fr;case Fr:U=Ka;break t;case ft:U=ur;break t;case Ur:return _r;case Pr:default:return St}return t.next_out=o,t.avail_out=h,t.next_in=n,t.avail_in=a,e.hold=f,e.bits=c,(e.wsize||b!==t.avail_out&&e.mode<ft&&(e.mode<vn||r!==cr))&&Wr(t,t.output,t.next_out,b-t.avail_out),k-=t.avail_in,b-=t.avail_out,t.total_in+=k,t.total_out+=b,e.total+=b,e.wrap&4&&b&&(t.adler=e.check=e.flags?pt(e.check,i,b,t.next_out-b):ue(e.check,i,b,t.next_out-b)),t.data_type=e.bits+(e.last?64:0)+(e.mode===Ft?128:0)+(e.mode===Me||e.mode===yn?256:0),(k===0&&b===0||r===cr)&&U===Xt&&(U=Ya),U},ns=t=>{if(qt(t))return St;let r=t.state;return r.window&&(r.window=null),t.state=null,Xt},rs=(t,r)=>{if(qt(t))return St;const e=t.state;return(e.wrap&2)===0?St:(e.head=r,r.done=!1,Xt)},is=(t,r)=>{const e=r.length;let s,i,n;return qt(t)||(s=t.state,s.wrap!==0&&s.mode!==Le)?St:s.mode===Le&&(i=1,i=ue(i,r,e,0),i!==s.check)?ur:(n=Wr(t,r,e,e),n?(s.mode=Ur,_r):(s.havedict=1,Xt))};var as=Mr,ss=$r,os=Lr,ls=Qa,fs=jr,ds=es,hs=ns,cs=rs,us=is,_s="pako inflate (from Nodeca project)",Ot={inflateReset:as,inflateReset2:ss,inflateResetKeep:os,inflateInit:ls,inflateInit2:fs,inflate:ds,inflateEnd:hs,inflateGetHeader:cs,inflateSetDictionary:us,inflateInfo:_s};function ps(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}var ms=ps;const Kr=Object.prototype.toString,{Z_NO_FLUSH:gs,Z_FINISH:Gr,Z_OK:ae,Z_STREAM_END:Sn,Z_NEED_DICT:An,Z_STREAM_ERROR:bs,Z_DATA_ERROR:Yr,Z_MEM_ERROR:ws,Z_BUF_ERROR:Xr}=_e,ys={chunkSize:1024*64,windowBits:15,to:""};function Se(t){this.options=Be.assign({},ys,t||{});const r=this.options;r.raw&&r.windowBits>=0&&r.windowBits<16&&(r.windowBits=-r.windowBits,r.windowBits===0&&(r.windowBits=-15)),r.windowBits>=0&&r.windowBits<16&&!(t&&t.windowBits)&&(r.windowBits+=32),r.windowBits>15&&r.windowBits<48&&(r.windowBits&15)===0&&(r.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new ir,this.strm.avail_out=0;let e=Ot.inflateInit2(this.strm,r.windowBits);if(e!==ae)throw new Error(Ht[e]);if(this.header=new ms,Ot.inflateGetHeader(this.strm,this.header),r.dictionary&&(typeof r.dictionary=="string"?r.dictionary=ve.string2buf(r.dictionary):Kr.call(r.dictionary)==="[object ArrayBuffer]"&&(r.dictionary=new Uint8Array(r.dictionary)),r.raw&&(e=Ot.inflateSetDictionary(this.strm,r.dictionary),e!==ae)))throw new Error(Ht[e])}Se.prototype.push=function(t,r){const e=this.strm,s=this.options.chunkSize,i=this.options.dictionary;let n,o,a;if(this.ended)return!1;for(r===~~r?o=r:o=r===!0?Gr:gs,Kr.call(t)==="[object ArrayBuffer]"?e.input=new Uint8Array(t):e.input=t,e.next_in=0,e.avail_in=e.input.length;;){for(e.avail_out===0&&(e.output=new Uint8Array(s),e.next_out=0,e.avail_out=s),n=Ot.inflate(e,o),n===An&&i&&(n=Ot.inflateSetDictionary(e,i),n===ae?n=Ot.inflate(e,o):n===Yr&&(n=An));e.avail_in>0&&n===Sn&&e.state.wrap&2&&e.state.flags!==0&&e.input[e.next_in]!==0;)Ot.inflateReset(e),n=Ot.inflate(e,o);switch(n){case bs:case Yr:case An:case ws:return this.onEnd(n),this.ended=!0,!1}if(a=e.avail_out,e.next_out&&(e.avail_out===0||n===Sn||o>0))if(this.options.to==="string"){let h=ve.utf8border(e.output,e.next_out),f=e.next_out-h,c=ve.buf2string(e.output,h);e.next_out=f,e.avail_out=s-f,f&&e.output.set(e.output.subarray(h,h+f),0),this.onData(c)}else this.onData(e.output.length===e.next_out?e.output:e.output.subarray(0,e.next_out)),e.avail_out=0,e.next_out=0;if(!((n===ae||n===Xr)&&a===0)){if(n===Sn)return n=Ot.inflateEnd(this.strm),this.onEnd(n),this.ended=!0,!0;if(e.avail_in===0){if(o===Gr)return n=Ot.inflateEnd(this.strm),this.onEnd(n===ae?Xr:n),this.ended=!0,!1;break}}}return!0},Se.prototype.onData=function(t){this.chunks.push(t)},Se.prototype.onEnd=function(t){t===ae&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=Be.flattenChunks(this.chunks)),this.chunks=[],this.err=t,this.msg=this.strm.msg};function En(t,r){const e=new Se(r);if(e.push(t,!0),e.err)throw e.msg||Ht[e.err];return e.result}function vs(t,r){return r=r||{},r.raw=!0,En(t,r)}var ks=Se,xs=En,Ss=vs,As=En,Es={Inflate:ks,inflate:xs,inflateRaw:Ss,ungzip:As};const{Deflate:Is,deflate:zs,deflateRaw:Cs,gzip:Rs}=Ua,{Inflate:Ts,inflate:Ds,inflateRaw:Os,ungzip:Ns}=Es;var Bs=Is,Fs=zs,Us=Cs,Ps=Rs,Zs=Ts,Ls=Ds,Ms=Os,$s=Ns,js=_e,qr={Deflate:Bs,deflate:Fs,deflateRaw:Us,gzip:Ps,Inflate:Zs,inflate:Ls,inflateRaw:Ms,ungzip:$s,constants:js},je=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function Hs(t){return t&&t.__esModule&&Object.prototype.hasOwnProperty.call(t,"default")?t.default:t}function He(t){throw new Error('Could not dynamically require "'+t+'". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.')}var In={exports:{}};var Jr;function Ws(){return Jr||(Jr=1,(function(t,r){(function(e){t.exports=e()})(function(){return(function e(s,i,n){function o(f,c){if(!i[f]){if(!s[f]){var k=typeof He=="function"&&He;if(!c&&k)return k(f,!0);if(a)return a(f,!0);var b=new Error("Cannot find module '"+f+"'");throw b.code="MODULE_NOT_FOUND",b}var d=i[f]={exports:{}};s[f][0].call(d.exports,function(g){var _=s[f][1][g];return o(_||g)},d,d.exports,e,s,i,n)}return i[f].exports}for(var a=typeof He=="function"&&He,h=0;h<n.length;h++)o(n[h]);return o})({1:[function(e,s,i){var n=e("./utils"),o=e("./support"),a="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";i.encode=function(h){for(var f,c,k,b,d,g,_,m=[],p=0,v=h.length,x=v,S=n.getTypeOf(h)!=="string";p<h.length;)x=v-p,k=S?(f=h[p++],c=p<v?h[p++]:0,p<v?h[p++]:0):(f=h.charCodeAt(p++),c=p<v?h.charCodeAt(p++):0,p<v?h.charCodeAt(p++):0),b=f>>2,d=(3&f)<<4|c>>4,g=1<x?(15&c)<<2|k>>6:64,_=2<x?63&k:64,m.push(a.charAt(b)+a.charAt(d)+a.charAt(g)+a.charAt(_));return m.join("")},i.decode=function(h){var f,c,k,b,d,g,_=0,m=0,p="data:";if(h.substr(0,p.length)===p)throw new Error("Invalid base64 input, it looks like a data url.");var v,x=3*(h=h.replace(/[^A-Za-z0-9+/=]/g,"")).length/4;if(h.charAt(h.length-1)===a.charAt(64)&&x--,h.charAt(h.length-2)===a.charAt(64)&&x--,x%1!=0)throw new Error("Invalid base64 input, bad content length.");for(v=o.uint8array?new Uint8Array(0|x):new Array(0|x);_<h.length;)f=a.indexOf(h.charAt(_++))<<2|(b=a.indexOf(h.charAt(_++)))>>4,c=(15&b)<<4|(d=a.indexOf(h.charAt(_++)))>>2,k=(3&d)<<6|(g=a.indexOf(h.charAt(_++))),v[m++]=f,d!==64&&(v[m++]=c),g!==64&&(v[m++]=k);return v}},{"./support":30,"./utils":32}],2:[function(e,s,i){var n=e("./external"),o=e("./stream/DataWorker"),a=e("./stream/Crc32Probe"),h=e("./stream/DataLengthProbe");function f(c,k,b,d,g){this.compressedSize=c,this.uncompressedSize=k,this.crc32=b,this.compression=d,this.compressedContent=g}f.prototype={getContentWorker:function(){var c=new o(n.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new h("data_length")),k=this;return c.on("end",function(){if(this.streamInfo.data_length!==k.uncompressedSize)throw new Error("Bug : uncompressed data size mismatch")}),c},getCompressedWorker:function(){return new o(n.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize",this.compressedSize).withStreamInfo("uncompressedSize",this.uncompressedSize).withStreamInfo("crc32",this.crc32).withStreamInfo("compression",this.compression)}},f.createWorkerFrom=function(c,k,b){return c.pipe(new a).pipe(new h("uncompressedSize")).pipe(k.compressWorker(b)).pipe(new h("compressedSize")).withStreamInfo("compression",k)},s.exports=f},{"./external":6,"./stream/Crc32Probe":25,"./stream/DataLengthProbe":26,"./stream/DataWorker":27}],3:[function(e,s,i){var n=e("./stream/GenericWorker");i.STORE={magic:"\0\0",compressWorker:function(){return new n("STORE compression")},uncompressWorker:function(){return new n("STORE decompression")}},i.DEFLATE=e("./flate")},{"./flate":7,"./stream/GenericWorker":28}],4:[function(e,s,i){var n=e("./utils"),o=(function(){for(var a,h=[],f=0;f<256;f++){a=f;for(var c=0;c<8;c++)a=1&a?3988292384^a>>>1:a>>>1;h[f]=a}return h})();s.exports=function(a,h){return a!==void 0&&a.length?n.getTypeOf(a)!=="string"?(function(f,c,k,b){var d=o,g=b+k;f^=-1;for(var _=b;_<g;_++)f=f>>>8^d[255&(f^c[_])];return-1^f})(0|h,a,a.length,0):(function(f,c,k,b){var d=o,g=b+k;f^=-1;for(var _=b;_<g;_++)f=f>>>8^d[255&(f^c.charCodeAt(_))];return-1^f})(0|h,a,a.length,0):0}},{"./utils":32}],5:[function(e,s,i){i.base64=!1,i.binary=!1,i.dir=!1,i.createFolders=!0,i.date=null,i.compression=null,i.compressionOptions=null,i.comment=null,i.unixPermissions=null,i.dosPermissions=null},{}],6:[function(e,s,i){var n=null;n=typeof Promise<"u"?Promise:e("lie"),s.exports={Promise:n}},{lie:37}],7:[function(e,s,i){var n=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Uint32Array<"u",o=e("pako"),a=e("./utils"),h=e("./stream/GenericWorker"),f=n?"uint8array":"array";function c(k,b){h.call(this,"FlateWorker/"+k),this._pako=null,this._pakoAction=k,this._pakoOptions=b,this.meta={}}i.magic="\b\0",a.inherits(c,h),c.prototype.processChunk=function(k){this.meta=k.meta,this._pako===null&&this._createPako(),this._pako.push(a.transformTo(f,k.data),!1)},c.prototype.flush=function(){h.prototype.flush.call(this),this._pako===null&&this._createPako(),this._pako.push([],!0)},c.prototype.cleanUp=function(){h.prototype.cleanUp.call(this),this._pako=null},c.prototype._createPako=function(){this._pako=new o[this._pakoAction]({raw:!0,level:this._pakoOptions.level||-1});var k=this;this._pako.onData=function(b){k.push({data:b,meta:k.meta})}},i.compressWorker=function(k){return new c("Deflate",k)},i.uncompressWorker=function(){return new c("Inflate",{})}},{"./stream/GenericWorker":28,"./utils":32,pako:38}],8:[function(e,s,i){function n(d,g){var _,m="";for(_=0;_<g;_++)m+=String.fromCharCode(255&d),d>>>=8;return m}function o(d,g,_,m,p,v){var x,S,I=d.file,B=d.compression,R=v!==f.utf8encode,U=a.transformTo("string",v(I.name)),T=a.transformTo("string",f.utf8encode(I.name)),F=I.comment,j=a.transformTo("string",v(F)),A=a.transformTo("string",f.utf8encode(F)),P=T.length!==I.name.length,u=A.length!==F.length,Z="",Q="",$="",et=I.dir,H=I.date,V={crc32:0,compressedSize:0,uncompressedSize:0};g&&!_||(V.crc32=d.crc32,V.compressedSize=d.compressedSize,V.uncompressedSize=d.uncompressedSize);var N=0;g&&(N|=8),R||!P&&!u||(N|=2048);var O=0,q=0;et&&(O|=16),p==="UNIX"?(q=798,O|=(function(K,dt){var _t=K;return K||(_t=dt?16893:33204),(65535&_t)<<16})(I.unixPermissions,et)):(q=20,O|=(function(K){return 63&(K||0)})(I.dosPermissions)),x=H.getUTCHours(),x<<=6,x|=H.getUTCMinutes(),x<<=5,x|=H.getUTCSeconds()/2,S=H.getUTCFullYear()-1980,S<<=4,S|=H.getUTCMonth()+1,S<<=5,S|=H.getUTCDate(),P&&(Q=n(1,1)+n(c(U),4)+T,Z+="up"+n(Q.length,2)+Q),u&&($=n(1,1)+n(c(j),4)+A,Z+="uc"+n($.length,2)+$);var Y="";return Y+=`
\0`,Y+=n(N,2),Y+=B.magic,Y+=n(x,2),Y+=n(S,2),Y+=n(V.crc32,4),Y+=n(V.compressedSize,4),Y+=n(V.uncompressedSize,4),Y+=n(U.length,2),Y+=n(Z.length,2),{fileRecord:k.LOCAL_FILE_HEADER+Y+U+Z,dirRecord:k.CENTRAL_FILE_HEADER+n(q,2)+Y+n(j.length,2)+"\0\0\0\0"+n(O,4)+n(m,4)+U+Z+j}}var a=e("../utils"),h=e("../stream/GenericWorker"),f=e("../utf8"),c=e("../crc32"),k=e("../signature");function b(d,g,_,m){h.call(this,"ZipFileWorker"),this.bytesWritten=0,this.zipComment=g,this.zipPlatform=_,this.encodeFileName=m,this.streamFiles=d,this.accumulate=!1,this.contentBuffer=[],this.dirRecords=[],this.currentSourceOffset=0,this.entriesCount=0,this.currentFile=null,this._sources=[]}a.inherits(b,h),b.prototype.push=function(d){var g=d.meta.percent||0,_=this.entriesCount,m=this._sources.length;this.accumulate?this.contentBuffer.push(d):(this.bytesWritten+=d.data.length,h.prototype.push.call(this,{data:d.data,meta:{currentFile:this.currentFile,percent:_?(g+100*(_-m-1))/_:100}}))},b.prototype.openedSource=function(d){this.currentSourceOffset=this.bytesWritten,this.currentFile=d.file.name;var g=this.streamFiles&&!d.file.dir;if(g){var _=o(d,g,!1,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);this.push({data:_.fileRecord,meta:{percent:0}})}else this.accumulate=!0},b.prototype.closedSource=function(d){this.accumulate=!1;var g=this.streamFiles&&!d.file.dir,_=o(d,g,!0,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);if(this.dirRecords.push(_.dirRecord),g)this.push({data:(function(m){return k.DATA_DESCRIPTOR+n(m.crc32,4)+n(m.compressedSize,4)+n(m.uncompressedSize,4)})(d),meta:{percent:100}});else for(this.push({data:_.fileRecord,meta:{percent:0}});this.contentBuffer.length;)this.push(this.contentBuffer.shift());this.currentFile=null},b.prototype.flush=function(){for(var d=this.bytesWritten,g=0;g<this.dirRecords.length;g++)this.push({data:this.dirRecords[g],meta:{percent:100}});var _=this.bytesWritten-d,m=(function(p,v,x,S,I){var B=a.transformTo("string",I(S));return k.CENTRAL_DIRECTORY_END+"\0\0\0\0"+n(p,2)+n(p,2)+n(v,4)+n(x,4)+n(B.length,2)+B})(this.dirRecords.length,_,d,this.zipComment,this.encodeFileName);this.push({data:m,meta:{percent:100}})},b.prototype.prepareNextSource=function(){this.previous=this._sources.shift(),this.openedSource(this.previous.streamInfo),this.isPaused?this.previous.pause():this.previous.resume()},b.prototype.registerPrevious=function(d){this._sources.push(d);var g=this;return d.on("data",function(_){g.processChunk(_)}),d.on("end",function(){g.closedSource(g.previous.streamInfo),g._sources.length?g.prepareNextSource():g.end()}),d.on("error",function(_){g.error(_)}),this},b.prototype.resume=function(){return!!h.prototype.resume.call(this)&&(!this.previous&&this._sources.length?(this.prepareNextSource(),!0):this.previous||this._sources.length||this.generatedError?void 0:(this.end(),!0))},b.prototype.error=function(d){var g=this._sources;if(!h.prototype.error.call(this,d))return!1;for(var _=0;_<g.length;_++)try{g[_].error(d)}catch{}return!0},b.prototype.lock=function(){h.prototype.lock.call(this);for(var d=this._sources,g=0;g<d.length;g++)d[g].lock()},s.exports=b},{"../crc32":4,"../signature":23,"../stream/GenericWorker":28,"../utf8":31,"../utils":32}],9:[function(e,s,i){var n=e("../compressions"),o=e("./ZipFileWorker");i.generateWorker=function(a,h,f){var c=new o(h.streamFiles,f,h.platform,h.encodeFileName),k=0;try{a.forEach(function(b,d){k++;var g=(function(v,x){var S=v||x,I=n[S];if(!I)throw new Error(S+" is not a valid compression method !");return I})(d.options.compression,h.compression),_=d.options.compressionOptions||h.compressionOptions||{},m=d.dir,p=d.date;d._compressWorker(g,_).withStreamInfo("file",{name:b,dir:m,date:p,comment:d.comment||"",unixPermissions:d.unixPermissions,dosPermissions:d.dosPermissions}).pipe(c)}),c.entriesCount=k}catch(b){c.error(b)}return c}},{"../compressions":3,"./ZipFileWorker":8}],10:[function(e,s,i){function n(){if(!(this instanceof n))return new n;if(arguments.length)throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");this.files=Object.create(null),this.comment=null,this.root="",this.clone=function(){var o=new n;for(var a in this)typeof this[a]!="function"&&(o[a]=this[a]);return o}}(n.prototype=e("./object")).loadAsync=e("./load"),n.support=e("./support"),n.defaults=e("./defaults"),n.version="3.10.1",n.loadAsync=function(o,a){return new n().loadAsync(o,a)},n.external=e("./external"),s.exports=n},{"./defaults":5,"./external":6,"./load":11,"./object":15,"./support":30}],11:[function(e,s,i){var n=e("./utils"),o=e("./external"),a=e("./utf8"),h=e("./zipEntries"),f=e("./stream/Crc32Probe"),c=e("./nodejsUtils");function k(b){return new o.Promise(function(d,g){var _=b.decompressed.getContentWorker().pipe(new f);_.on("error",function(m){g(m)}).on("end",function(){_.streamInfo.crc32!==b.decompressed.crc32?g(new Error("Corrupted zip : CRC32 mismatch")):d()}).resume()})}s.exports=function(b,d){var g=this;return d=n.extend(d||{},{base64:!1,checkCRC32:!1,optimizedBinaryString:!1,createFolders:!1,decodeFileName:a.utf8decode}),c.isNode&&c.isStream(b)?o.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")):n.prepareContent("the loaded zip file",b,!0,d.optimizedBinaryString,d.base64).then(function(_){var m=new h(d);return m.load(_),m}).then(function(_){var m=[o.Promise.resolve(_)],p=_.files;if(d.checkCRC32)for(var v=0;v<p.length;v++)m.push(k(p[v]));return o.Promise.all(m)}).then(function(_){for(var m=_.shift(),p=m.files,v=0;v<p.length;v++){var x=p[v],S=x.fileNameStr,I=n.resolve(x.fileNameStr);g.file(I,x.decompressed,{binary:!0,optimizedBinaryString:!0,date:x.date,dir:x.dir,comment:x.fileCommentStr.length?x.fileCommentStr:null,unixPermissions:x.unixPermissions,dosPermissions:x.dosPermissions,createFolders:d.createFolders}),x.dir||(g.file(I).unsafeOriginalName=S)}return m.zipComment.length&&(g.comment=m.zipComment),g})}},{"./external":6,"./nodejsUtils":14,"./stream/Crc32Probe":25,"./utf8":31,"./utils":32,"./zipEntries":33}],12:[function(e,s,i){var n=e("../utils"),o=e("../stream/GenericWorker");function a(h,f){o.call(this,"Nodejs stream input adapter for "+h),this._upstreamEnded=!1,this._bindStream(f)}n.inherits(a,o),a.prototype._bindStream=function(h){var f=this;(this._stream=h).pause(),h.on("data",function(c){f.push({data:c,meta:{percent:0}})}).on("error",function(c){f.isPaused?this.generatedError=c:f.error(c)}).on("end",function(){f.isPaused?f._upstreamEnded=!0:f.end()})},a.prototype.pause=function(){return!!o.prototype.pause.call(this)&&(this._stream.pause(),!0)},a.prototype.resume=function(){return!!o.prototype.resume.call(this)&&(this._upstreamEnded?this.end():this._stream.resume(),!0)},s.exports=a},{"../stream/GenericWorker":28,"../utils":32}],13:[function(e,s,i){var n=e("readable-stream").Readable;function o(a,h,f){n.call(this,h),this._helper=a;var c=this;a.on("data",function(k,b){c.push(k)||c._helper.pause(),f&&f(b)}).on("error",function(k){c.emit("error",k)}).on("end",function(){c.push(null)})}e("../utils").inherits(o,n),o.prototype._read=function(){this._helper.resume()},s.exports=o},{"../utils":32,"readable-stream":16}],14:[function(e,s,i){s.exports={isNode:typeof Buffer<"u",newBufferFrom:function(n,o){if(Buffer.from&&Buffer.from!==Uint8Array.from)return Buffer.from(n,o);if(typeof n=="number")throw new Error('The "data" argument must not be a number');return new Buffer(n,o)},allocBuffer:function(n){if(Buffer.alloc)return Buffer.alloc(n);var o=new Buffer(n);return o.fill(0),o},isBuffer:function(n){return Buffer.isBuffer(n)},isStream:function(n){return n&&typeof n.on=="function"&&typeof n.pause=="function"&&typeof n.resume=="function"}}},{}],15:[function(e,s,i){function n(I,B,R){var U,T=a.getTypeOf(B),F=a.extend(R||{},c);F.date=F.date||new Date,F.compression!==null&&(F.compression=F.compression.toUpperCase()),typeof F.unixPermissions=="string"&&(F.unixPermissions=parseInt(F.unixPermissions,8)),F.unixPermissions&&16384&F.unixPermissions&&(F.dir=!0),F.dosPermissions&&16&F.dosPermissions&&(F.dir=!0),F.dir&&(I=p(I)),F.createFolders&&(U=m(I))&&v.call(this,U,!0);var j=T==="string"&&F.binary===!1&&F.base64===!1;R&&R.binary!==void 0||(F.binary=!j),(B instanceof k&&B.uncompressedSize===0||F.dir||!B||B.length===0)&&(F.base64=!1,F.binary=!0,B="",F.compression="STORE",T="string");var A=null;A=B instanceof k||B instanceof h?B:g.isNode&&g.isStream(B)?new _(I,B):a.prepareContent(I,B,F.binary,F.optimizedBinaryString,F.base64);var P=new b(I,A,F);this.files[I]=P}var o=e("./utf8"),a=e("./utils"),h=e("./stream/GenericWorker"),f=e("./stream/StreamHelper"),c=e("./defaults"),k=e("./compressedObject"),b=e("./zipObject"),d=e("./generate"),g=e("./nodejsUtils"),_=e("./nodejs/NodejsStreamInputAdapter"),m=function(I){I.slice(-1)==="/"&&(I=I.substring(0,I.length-1));var B=I.lastIndexOf("/");return 0<B?I.substring(0,B):""},p=function(I){return I.slice(-1)!=="/"&&(I+="/"),I},v=function(I,B){return B=B!==void 0?B:c.createFolders,I=p(I),this.files[I]||n.call(this,I,null,{dir:!0,createFolders:B}),this.files[I]};function x(I){return Object.prototype.toString.call(I)==="[object RegExp]"}var S={load:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},forEach:function(I){var B,R,U;for(B in this.files)U=this.files[B],(R=B.slice(this.root.length,B.length))&&B.slice(0,this.root.length)===this.root&&I(R,U)},filter:function(I){var B=[];return this.forEach(function(R,U){I(R,U)&&B.push(U)}),B},file:function(I,B,R){if(arguments.length!==1)return I=this.root+I,n.call(this,I,B,R),this;if(x(I)){var U=I;return this.filter(function(F,j){return!j.dir&&U.test(F)})}var T=this.files[this.root+I];return T&&!T.dir?T:null},folder:function(I){if(!I)return this;if(x(I))return this.filter(function(T,F){return F.dir&&I.test(T)});var B=this.root+I,R=v.call(this,B),U=this.clone();return U.root=R.name,U},remove:function(I){I=this.root+I;var B=this.files[I];if(B||(I.slice(-1)!=="/"&&(I+="/"),B=this.files[I]),B&&!B.dir)delete this.files[I];else for(var R=this.filter(function(T,F){return F.name.slice(0,I.length)===I}),U=0;U<R.length;U++)delete this.files[R[U].name];return this},generate:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},generateInternalStream:function(I){var B,R={};try{if((R=a.extend(I||{},{streamFiles:!1,compression:"STORE",compressionOptions:null,type:"",platform:"DOS",comment:null,mimeType:"application/zip",encodeFileName:o.utf8encode})).type=R.type.toLowerCase(),R.compression=R.compression.toUpperCase(),R.type==="binarystring"&&(R.type="string"),!R.type)throw new Error("No output type specified.");a.checkSupport(R.type),R.platform!=="darwin"&&R.platform!=="freebsd"&&R.platform!=="linux"&&R.platform!=="sunos"||(R.platform="UNIX"),R.platform==="win32"&&(R.platform="DOS");var U=R.comment||this.comment||"";B=d.generateWorker(this,R,U)}catch(T){(B=new h("error")).error(T)}return new f(B,R.type||"string",R.mimeType)},generateAsync:function(I,B){return this.generateInternalStream(I).accumulate(B)},generateNodeStream:function(I,B){return(I=I||{}).type||(I.type="nodebuffer"),this.generateInternalStream(I).toNodejsStream(B)}};s.exports=S},{"./compressedObject":2,"./defaults":5,"./generate":9,"./nodejs/NodejsStreamInputAdapter":12,"./nodejsUtils":14,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31,"./utils":32,"./zipObject":35}],16:[function(e,s,i){s.exports=e("stream")},{stream:void 0}],17:[function(e,s,i){var n=e("./DataReader");function o(a){n.call(this,a);for(var h=0;h<this.data.length;h++)a[h]=255&a[h]}e("../utils").inherits(o,n),o.prototype.byteAt=function(a){return this.data[this.zero+a]},o.prototype.lastIndexOfSignature=function(a){for(var h=a.charCodeAt(0),f=a.charCodeAt(1),c=a.charCodeAt(2),k=a.charCodeAt(3),b=this.length-4;0<=b;--b)if(this.data[b]===h&&this.data[b+1]===f&&this.data[b+2]===c&&this.data[b+3]===k)return b-this.zero;return-1},o.prototype.readAndCheckSignature=function(a){var h=a.charCodeAt(0),f=a.charCodeAt(1),c=a.charCodeAt(2),k=a.charCodeAt(3),b=this.readData(4);return h===b[0]&&f===b[1]&&c===b[2]&&k===b[3]},o.prototype.readData=function(a){if(this.checkOffset(a),a===0)return[];var h=this.data.slice(this.zero+this.index,this.zero+this.index+a);return this.index+=a,h},s.exports=o},{"../utils":32,"./DataReader":18}],18:[function(e,s,i){var n=e("../utils");function o(a){this.data=a,this.length=a.length,this.index=0,this.zero=0}o.prototype={checkOffset:function(a){this.checkIndex(this.index+a)},checkIndex:function(a){if(this.length<this.zero+a||a<0)throw new Error("End of data reached (data length = "+this.length+", asked index = "+a+"). Corrupted zip ?")},setIndex:function(a){this.checkIndex(a),this.index=a},skip:function(a){this.setIndex(this.index+a)},byteAt:function(){},readInt:function(a){var h,f=0;for(this.checkOffset(a),h=this.index+a-1;h>=this.index;h--)f=(f<<8)+this.byteAt(h);return this.index+=a,f},readString:function(a){return n.transformTo("string",this.readData(a))},readData:function(){},lastIndexOfSignature:function(){},readAndCheckSignature:function(){},readDate:function(){var a=this.readInt(4);return new Date(Date.UTC(1980+(a>>25&127),(a>>21&15)-1,a>>16&31,a>>11&31,a>>5&63,(31&a)<<1))}},s.exports=o},{"../utils":32}],19:[function(e,s,i){var n=e("./Uint8ArrayReader");function o(a){n.call(this,a)}e("../utils").inherits(o,n),o.prototype.readData=function(a){this.checkOffset(a);var h=this.data.slice(this.zero+this.index,this.zero+this.index+a);return this.index+=a,h},s.exports=o},{"../utils":32,"./Uint8ArrayReader":21}],20:[function(e,s,i){var n=e("./DataReader");function o(a){n.call(this,a)}e("../utils").inherits(o,n),o.prototype.byteAt=function(a){return this.data.charCodeAt(this.zero+a)},o.prototype.lastIndexOfSignature=function(a){return this.data.lastIndexOf(a)-this.zero},o.prototype.readAndCheckSignature=function(a){return a===this.readData(4)},o.prototype.readData=function(a){this.checkOffset(a);var h=this.data.slice(this.zero+this.index,this.zero+this.index+a);return this.index+=a,h},s.exports=o},{"../utils":32,"./DataReader":18}],21:[function(e,s,i){var n=e("./ArrayReader");function o(a){n.call(this,a)}e("../utils").inherits(o,n),o.prototype.readData=function(a){if(this.checkOffset(a),a===0)return new Uint8Array(0);var h=this.data.subarray(this.zero+this.index,this.zero+this.index+a);return this.index+=a,h},s.exports=o},{"../utils":32,"./ArrayReader":17}],22:[function(e,s,i){var n=e("../utils"),o=e("../support"),a=e("./ArrayReader"),h=e("./StringReader"),f=e("./NodeBufferReader"),c=e("./Uint8ArrayReader");s.exports=function(k){var b=n.getTypeOf(k);return n.checkSupport(b),b!=="string"||o.uint8array?b==="nodebuffer"?new f(k):o.uint8array?new c(n.transformTo("uint8array",k)):new a(n.transformTo("array",k)):new h(k)}},{"../support":30,"../utils":32,"./ArrayReader":17,"./NodeBufferReader":19,"./StringReader":20,"./Uint8ArrayReader":21}],23:[function(e,s,i){i.LOCAL_FILE_HEADER="PK",i.CENTRAL_FILE_HEADER="PK",i.CENTRAL_DIRECTORY_END="PK",i.ZIP64_CENTRAL_DIRECTORY_LOCATOR="PK\x07",i.ZIP64_CENTRAL_DIRECTORY_END="PK",i.DATA_DESCRIPTOR="PK\x07\b"},{}],24:[function(e,s,i){var n=e("./GenericWorker"),o=e("../utils");function a(h){n.call(this,"ConvertWorker to "+h),this.destType=h}o.inherits(a,n),a.prototype.processChunk=function(h){this.push({data:o.transformTo(this.destType,h.data),meta:h.meta})},s.exports=a},{"../utils":32,"./GenericWorker":28}],25:[function(e,s,i){var n=e("./GenericWorker"),o=e("../crc32");function a(){n.call(this,"Crc32Probe"),this.withStreamInfo("crc32",0)}e("../utils").inherits(a,n),a.prototype.processChunk=function(h){this.streamInfo.crc32=o(h.data,this.streamInfo.crc32||0),this.push(h)},s.exports=a},{"../crc32":4,"../utils":32,"./GenericWorker":28}],26:[function(e,s,i){var n=e("../utils"),o=e("./GenericWorker");function a(h){o.call(this,"DataLengthProbe for "+h),this.propName=h,this.withStreamInfo(h,0)}n.inherits(a,o),a.prototype.processChunk=function(h){if(h){var f=this.streamInfo[this.propName]||0;this.streamInfo[this.propName]=f+h.data.length}o.prototype.processChunk.call(this,h)},s.exports=a},{"../utils":32,"./GenericWorker":28}],27:[function(e,s,i){var n=e("../utils"),o=e("./GenericWorker");function a(h){o.call(this,"DataWorker");var f=this;this.dataIsReady=!1,this.index=0,this.max=0,this.data=null,this.type="",this._tickScheduled=!1,h.then(function(c){f.dataIsReady=!0,f.data=c,f.max=c&&c.length||0,f.type=n.getTypeOf(c),f.isPaused||f._tickAndRepeat()},function(c){f.error(c)})}n.inherits(a,o),a.prototype.cleanUp=function(){o.prototype.cleanUp.call(this),this.data=null},a.prototype.resume=function(){return!!o.prototype.resume.call(this)&&(!this._tickScheduled&&this.dataIsReady&&(this._tickScheduled=!0,n.delay(this._tickAndRepeat,[],this)),!0)},a.prototype._tickAndRepeat=function(){this._tickScheduled=!1,this.isPaused||this.isFinished||(this._tick(),this.isFinished||(n.delay(this._tickAndRepeat,[],this),this._tickScheduled=!0))},a.prototype._tick=function(){if(this.isPaused||this.isFinished)return!1;var h=null,f=Math.min(this.max,this.index+16384);if(this.index>=this.max)return this.end();switch(this.type){case"string":h=this.data.substring(this.index,f);break;case"uint8array":h=this.data.subarray(this.index,f);break;case"array":case"nodebuffer":h=this.data.slice(this.index,f)}return this.index=f,this.push({data:h,meta:{percent:this.max?this.index/this.max*100:0}})},s.exports=a},{"../utils":32,"./GenericWorker":28}],28:[function(e,s,i){function n(o){this.name=o||"default",this.streamInfo={},this.generatedError=null,this.extraStreamInfo={},this.isPaused=!0,this.isFinished=!1,this.isLocked=!1,this._listeners={data:[],end:[],error:[]},this.previous=null}n.prototype={push:function(o){this.emit("data",o)},end:function(){if(this.isFinished)return!1;this.flush();try{this.emit("end"),this.cleanUp(),this.isFinished=!0}catch(o){this.emit("error",o)}return!0},error:function(o){return!this.isFinished&&(this.isPaused?this.generatedError=o:(this.isFinished=!0,this.emit("error",o),this.previous&&this.previous.error(o),this.cleanUp()),!0)},on:function(o,a){return this._listeners[o].push(a),this},cleanUp:function(){this.streamInfo=this.generatedError=this.extraStreamInfo=null,this._listeners=[]},emit:function(o,a){if(this._listeners[o])for(var h=0;h<this._listeners[o].length;h++)this._listeners[o][h].call(this,a)},pipe:function(o){return o.registerPrevious(this)},registerPrevious:function(o){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.streamInfo=o.streamInfo,this.mergeStreamInfo(),this.previous=o;var a=this;return o.on("data",function(h){a.processChunk(h)}),o.on("end",function(){a.end()}),o.on("error",function(h){a.error(h)}),this},pause:function(){return!this.isPaused&&!this.isFinished&&(this.isPaused=!0,this.previous&&this.previous.pause(),!0)},resume:function(){if(!this.isPaused||this.isFinished)return!1;var o=this.isPaused=!1;return this.generatedError&&(this.error(this.generatedError),o=!0),this.previous&&this.previous.resume(),!o},flush:function(){},processChunk:function(o){this.push(o)},withStreamInfo:function(o,a){return this.extraStreamInfo[o]=a,this.mergeStreamInfo(),this},mergeStreamInfo:function(){for(var o in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo,o)&&(this.streamInfo[o]=this.extraStreamInfo[o])},lock:function(){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.isLocked=!0,this.previous&&this.previous.lock()},toString:function(){var o="Worker "+this.name;return this.previous?this.previous+" -> "+o:o}},s.exports=n},{}],29:[function(e,s,i){var n=e("../utils"),o=e("./ConvertWorker"),a=e("./GenericWorker"),h=e("../base64"),f=e("../support"),c=e("../external"),k=null;if(f.nodestream)try{k=e("../nodejs/NodejsStreamOutputAdapter")}catch{}function b(g,_){return new c.Promise(function(m,p){var v=[],x=g._internalType,S=g._outputType,I=g._mimeType;g.on("data",function(B,R){v.push(B),_&&_(R)}).on("error",function(B){v=[],p(B)}).on("end",function(){try{var B=(function(R,U,T){switch(R){case"blob":return n.newBlob(n.transformTo("arraybuffer",U),T);case"base64":return h.encode(U);default:return n.transformTo(R,U)}})(S,(function(R,U){var T,F=0,j=null,A=0;for(T=0;T<U.length;T++)A+=U[T].length;switch(R){case"string":return U.join("");case"array":return Array.prototype.concat.apply([],U);case"uint8array":for(j=new Uint8Array(A),T=0;T<U.length;T++)j.set(U[T],F),F+=U[T].length;return j;case"nodebuffer":return Buffer.concat(U);default:throw new Error("concat : unsupported type '"+R+"'")}})(x,v),I);m(B)}catch(R){p(R)}v=[]}).resume()})}function d(g,_,m){var p=_;switch(_){case"blob":case"arraybuffer":p="uint8array";break;case"base64":p="string"}try{this._internalType=p,this._outputType=_,this._mimeType=m,n.checkSupport(p),this._worker=g.pipe(new o(p)),g.lock()}catch(v){this._worker=new a("error"),this._worker.error(v)}}d.prototype={accumulate:function(g){return b(this,g)},on:function(g,_){var m=this;return g==="data"?this._worker.on(g,function(p){_.call(m,p.data,p.meta)}):this._worker.on(g,function(){n.delay(_,arguments,m)}),this},resume:function(){return n.delay(this._worker.resume,[],this._worker),this},pause:function(){return this._worker.pause(),this},toNodejsStream:function(g){if(n.checkSupport("nodestream"),this._outputType!=="nodebuffer")throw new Error(this._outputType+" is not supported by this method");return new k(this,{objectMode:this._outputType!=="nodebuffer"},g)}},s.exports=d},{"../base64":1,"../external":6,"../nodejs/NodejsStreamOutputAdapter":13,"../support":30,"../utils":32,"./ConvertWorker":24,"./GenericWorker":28}],30:[function(e,s,i){if(i.base64=!0,i.array=!0,i.string=!0,i.arraybuffer=typeof ArrayBuffer<"u"&&typeof Uint8Array<"u",i.nodebuffer=typeof Buffer<"u",i.uint8array=typeof Uint8Array<"u",typeof ArrayBuffer>"u")i.blob=!1;else{var n=new ArrayBuffer(0);try{i.blob=new Blob([n],{type:"application/zip"}).size===0}catch{try{var o=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);o.append(n),i.blob=o.getBlob("application/zip").size===0}catch{i.blob=!1}}}try{i.nodestream=!!e("readable-stream").Readable}catch{i.nodestream=!1}},{"readable-stream":16}],31:[function(e,s,i){for(var n=e("./utils"),o=e("./support"),a=e("./nodejsUtils"),h=e("./stream/GenericWorker"),f=new Array(256),c=0;c<256;c++)f[c]=252<=c?6:248<=c?5:240<=c?4:224<=c?3:192<=c?2:1;f[254]=f[254]=1;function k(){h.call(this,"utf-8 decode"),this.leftOver=null}function b(){h.call(this,"utf-8 encode")}i.utf8encode=function(d){return o.nodebuffer?a.newBufferFrom(d,"utf-8"):(function(g){var _,m,p,v,x,S=g.length,I=0;for(v=0;v<S;v++)(64512&(m=g.charCodeAt(v)))==55296&&v+1<S&&(64512&(p=g.charCodeAt(v+1)))==56320&&(m=65536+(m-55296<<10)+(p-56320),v++),I+=m<128?1:m<2048?2:m<65536?3:4;for(_=o.uint8array?new Uint8Array(I):new Array(I),v=x=0;x<I;v++)(64512&(m=g.charCodeAt(v)))==55296&&v+1<S&&(64512&(p=g.charCodeAt(v+1)))==56320&&(m=65536+(m-55296<<10)+(p-56320),v++),m<128?_[x++]=m:(m<2048?_[x++]=192|m>>>6:(m<65536?_[x++]=224|m>>>12:(_[x++]=240|m>>>18,_[x++]=128|m>>>12&63),_[x++]=128|m>>>6&63),_[x++]=128|63&m);return _})(d)},i.utf8decode=function(d){return o.nodebuffer?n.transformTo("nodebuffer",d).toString("utf-8"):(function(g){var _,m,p,v,x=g.length,S=new Array(2*x);for(_=m=0;_<x;)if((p=g[_++])<128)S[m++]=p;else if(4<(v=f[p]))S[m++]=65533,_+=v-1;else{for(p&=v===2?31:v===3?15:7;1<v&&_<x;)p=p<<6|63&g[_++],v--;1<v?S[m++]=65533:p<65536?S[m++]=p:(p-=65536,S[m++]=55296|p>>10&1023,S[m++]=56320|1023&p)}return S.length!==m&&(S.subarray?S=S.subarray(0,m):S.length=m),n.applyFromCharCode(S)})(d=n.transformTo(o.uint8array?"uint8array":"array",d))},n.inherits(k,h),k.prototype.processChunk=function(d){var g=n.transformTo(o.uint8array?"uint8array":"array",d.data);if(this.leftOver&&this.leftOver.length){if(o.uint8array){var _=g;(g=new Uint8Array(_.length+this.leftOver.length)).set(this.leftOver,0),g.set(_,this.leftOver.length)}else g=this.leftOver.concat(g);this.leftOver=null}var m=(function(v,x){var S;for((x=x||v.length)>v.length&&(x=v.length),S=x-1;0<=S&&(192&v[S])==128;)S--;return S<0||S===0?x:S+f[v[S]]>x?S:x})(g),p=g;m!==g.length&&(o.uint8array?(p=g.subarray(0,m),this.leftOver=g.subarray(m,g.length)):(p=g.slice(0,m),this.leftOver=g.slice(m,g.length))),this.push({data:i.utf8decode(p),meta:d.meta})},k.prototype.flush=function(){this.leftOver&&this.leftOver.length&&(this.push({data:i.utf8decode(this.leftOver),meta:{}}),this.leftOver=null)},i.Utf8DecodeWorker=k,n.inherits(b,h),b.prototype.processChunk=function(d){this.push({data:i.utf8encode(d.data),meta:d.meta})},i.Utf8EncodeWorker=b},{"./nodejsUtils":14,"./stream/GenericWorker":28,"./support":30,"./utils":32}],32:[function(e,s,i){var n=e("./support"),o=e("./base64"),a=e("./nodejsUtils"),h=e("./external");function f(_){return _}function c(_,m){for(var p=0;p<_.length;++p)m[p]=255&_.charCodeAt(p);return m}e("setimmediate"),i.newBlob=function(_,m){i.checkSupport("blob");try{return new Blob([_],{type:m})}catch{try{var p=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);return p.append(_),p.getBlob(m)}catch{throw new Error("Bug : can't construct the Blob.")}}};var k={stringifyByChunk:function(_,m,p){var v=[],x=0,S=_.length;if(S<=p)return String.fromCharCode.apply(null,_);for(;x<S;)m==="array"||m==="nodebuffer"?v.push(String.fromCharCode.apply(null,_.slice(x,Math.min(x+p,S)))):v.push(String.fromCharCode.apply(null,_.subarray(x,Math.min(x+p,S)))),x+=p;return v.join("")},stringifyByChar:function(_){for(var m="",p=0;p<_.length;p++)m+=String.fromCharCode(_[p]);return m},applyCanBeUsed:{uint8array:(function(){try{return n.uint8array&&String.fromCharCode.apply(null,new Uint8Array(1)).length===1}catch{return!1}})(),nodebuffer:(function(){try{return n.nodebuffer&&String.fromCharCode.apply(null,a.allocBuffer(1)).length===1}catch{return!1}})()}};function b(_){var m=65536,p=i.getTypeOf(_),v=!0;if(p==="uint8array"?v=k.applyCanBeUsed.uint8array:p==="nodebuffer"&&(v=k.applyCanBeUsed.nodebuffer),v)for(;1<m;)try{return k.stringifyByChunk(_,p,m)}catch{m=Math.floor(m/2)}return k.stringifyByChar(_)}function d(_,m){for(var p=0;p<_.length;p++)m[p]=_[p];return m}i.applyFromCharCode=b;var g={};g.string={string:f,array:function(_){return c(_,new Array(_.length))},arraybuffer:function(_){return g.string.uint8array(_).buffer},uint8array:function(_){return c(_,new Uint8Array(_.length))},nodebuffer:function(_){return c(_,a.allocBuffer(_.length))}},g.array={string:b,array:f,arraybuffer:function(_){return new Uint8Array(_).buffer},uint8array:function(_){return new Uint8Array(_)},nodebuffer:function(_){return a.newBufferFrom(_)}},g.arraybuffer={string:function(_){return b(new Uint8Array(_))},array:function(_){return d(new Uint8Array(_),new Array(_.byteLength))},arraybuffer:f,uint8array:function(_){return new Uint8Array(_)},nodebuffer:function(_){return a.newBufferFrom(new Uint8Array(_))}},g.uint8array={string:b,array:function(_){return d(_,new Array(_.length))},arraybuffer:function(_){return _.buffer},uint8array:f,nodebuffer:function(_){return a.newBufferFrom(_)}},g.nodebuffer={string:b,array:function(_){return d(_,new Array(_.length))},arraybuffer:function(_){return g.nodebuffer.uint8array(_).buffer},uint8array:function(_){return d(_,new Uint8Array(_.length))},nodebuffer:f},i.transformTo=function(_,m){if(m=m||"",!_)return m;i.checkSupport(_);var p=i.getTypeOf(m);return g[p][_](m)},i.resolve=function(_){for(var m=_.split("/"),p=[],v=0;v<m.length;v++){var x=m[v];x==="."||x===""&&v!==0&&v!==m.length-1||(x===".."?p.pop():p.push(x))}return p.join("/")},i.getTypeOf=function(_){return typeof _=="string"?"string":Object.prototype.toString.call(_)==="[object Array]"?"array":n.nodebuffer&&a.isBuffer(_)?"nodebuffer":n.uint8array&&_ instanceof Uint8Array?"uint8array":n.arraybuffer&&_ instanceof ArrayBuffer?"arraybuffer":void 0},i.checkSupport=function(_){if(!n[_.toLowerCase()])throw new Error(_+" is not supported by this platform")},i.MAX_VALUE_16BITS=65535,i.MAX_VALUE_32BITS=-1,i.pretty=function(_){var m,p,v="";for(p=0;p<(_||"").length;p++)v+="\\x"+((m=_.charCodeAt(p))<16?"0":"")+m.toString(16).toUpperCase();return v},i.delay=function(_,m,p){setImmediate(function(){_.apply(p||null,m||[])})},i.inherits=function(_,m){function p(){}p.prototype=m.prototype,_.prototype=new p},i.extend=function(){var _,m,p={};for(_=0;_<arguments.length;_++)for(m in arguments[_])Object.prototype.hasOwnProperty.call(arguments[_],m)&&p[m]===void 0&&(p[m]=arguments[_][m]);return p},i.prepareContent=function(_,m,p,v,x){return h.Promise.resolve(m).then(function(S){return n.blob&&(S instanceof Blob||["[object File]","[object Blob]"].indexOf(Object.prototype.toString.call(S))!==-1)&&typeof FileReader<"u"?new h.Promise(function(I,B){var R=new FileReader;R.onload=function(U){I(U.target.result)},R.onerror=function(U){B(U.target.error)},R.readAsArrayBuffer(S)}):S}).then(function(S){var I=i.getTypeOf(S);return I?(I==="arraybuffer"?S=i.transformTo("uint8array",S):I==="string"&&(x?S=o.decode(S):p&&v!==!0&&(S=(function(B){return c(B,n.uint8array?new Uint8Array(B.length):new Array(B.length))})(S))),S):h.Promise.reject(new Error("Can't read the data of '"+_+"'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"))})}},{"./base64":1,"./external":6,"./nodejsUtils":14,"./support":30,setimmediate:54}],33:[function(e,s,i){var n=e("./reader/readerFor"),o=e("./utils"),a=e("./signature"),h=e("./zipEntry"),f=e("./support");function c(k){this.files=[],this.loadOptions=k}c.prototype={checkSignature:function(k){if(!this.reader.readAndCheckSignature(k)){this.reader.index-=4;var b=this.reader.readString(4);throw new Error("Corrupted zip or bug: unexpected signature ("+o.pretty(b)+", expected "+o.pretty(k)+")")}},isSignature:function(k,b){var d=this.reader.index;this.reader.setIndex(k);var g=this.reader.readString(4)===b;return this.reader.setIndex(d),g},readBlockEndOfCentral:function(){this.diskNumber=this.reader.readInt(2),this.diskWithCentralDirStart=this.reader.readInt(2),this.centralDirRecordsOnThisDisk=this.reader.readInt(2),this.centralDirRecords=this.reader.readInt(2),this.centralDirSize=this.reader.readInt(4),this.centralDirOffset=this.reader.readInt(4),this.zipCommentLength=this.reader.readInt(2);var k=this.reader.readData(this.zipCommentLength),b=f.uint8array?"uint8array":"array",d=o.transformTo(b,k);this.zipComment=this.loadOptions.decodeFileName(d)},readBlockZip64EndOfCentral:function(){this.zip64EndOfCentralSize=this.reader.readInt(8),this.reader.skip(4),this.diskNumber=this.reader.readInt(4),this.diskWithCentralDirStart=this.reader.readInt(4),this.centralDirRecordsOnThisDisk=this.reader.readInt(8),this.centralDirRecords=this.reader.readInt(8),this.centralDirSize=this.reader.readInt(8),this.centralDirOffset=this.reader.readInt(8),this.zip64ExtensibleData={};for(var k,b,d,g=this.zip64EndOfCentralSize-44;0<g;)k=this.reader.readInt(2),b=this.reader.readInt(4),d=this.reader.readData(b),this.zip64ExtensibleData[k]={id:k,length:b,value:d}},readBlockZip64EndOfCentralLocator:function(){if(this.diskWithZip64CentralDirStart=this.reader.readInt(4),this.relativeOffsetEndOfZip64CentralDir=this.reader.readInt(8),this.disksCount=this.reader.readInt(4),1<this.disksCount)throw new Error("Multi-volumes zip are not supported")},readLocalFiles:function(){var k,b;for(k=0;k<this.files.length;k++)b=this.files[k],this.reader.setIndex(b.localHeaderOffset),this.checkSignature(a.LOCAL_FILE_HEADER),b.readLocalPart(this.reader),b.handleUTF8(),b.processAttributes()},readCentralDir:function(){var k;for(this.reader.setIndex(this.centralDirOffset);this.reader.readAndCheckSignature(a.CENTRAL_FILE_HEADER);)(k=new h({zip64:this.zip64},this.loadOptions)).readCentralPart(this.reader),this.files.push(k);if(this.centralDirRecords!==this.files.length&&this.centralDirRecords!==0&&this.files.length===0)throw new Error("Corrupted zip or bug: expected "+this.centralDirRecords+" records in central dir, got "+this.files.length)},readEndOfCentral:function(){var k=this.reader.lastIndexOfSignature(a.CENTRAL_DIRECTORY_END);if(k<0)throw this.isSignature(0,a.LOCAL_FILE_HEADER)?new Error("Corrupted zip: can't find end of central directory"):new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html");this.reader.setIndex(k);var b=k;if(this.checkSignature(a.CENTRAL_DIRECTORY_END),this.readBlockEndOfCentral(),this.diskNumber===o.MAX_VALUE_16BITS||this.diskWithCentralDirStart===o.MAX_VALUE_16BITS||this.centralDirRecordsOnThisDisk===o.MAX_VALUE_16BITS||this.centralDirRecords===o.MAX_VALUE_16BITS||this.centralDirSize===o.MAX_VALUE_32BITS||this.centralDirOffset===o.MAX_VALUE_32BITS){if(this.zip64=!0,(k=this.reader.lastIndexOfSignature(a.ZIP64_CENTRAL_DIRECTORY_LOCATOR))<0)throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");if(this.reader.setIndex(k),this.checkSignature(a.ZIP64_CENTRAL_DIRECTORY_LOCATOR),this.readBlockZip64EndOfCentralLocator(),!this.isSignature(this.relativeOffsetEndOfZip64CentralDir,a.ZIP64_CENTRAL_DIRECTORY_END)&&(this.relativeOffsetEndOfZip64CentralDir=this.reader.lastIndexOfSignature(a.ZIP64_CENTRAL_DIRECTORY_END),this.relativeOffsetEndOfZip64CentralDir<0))throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir),this.checkSignature(a.ZIP64_CENTRAL_DIRECTORY_END),this.readBlockZip64EndOfCentral()}var d=this.centralDirOffset+this.centralDirSize;this.zip64&&(d+=20,d+=12+this.zip64EndOfCentralSize);var g=b-d;if(0<g)this.isSignature(b,a.CENTRAL_FILE_HEADER)||(this.reader.zero=g);else if(g<0)throw new Error("Corrupted zip: missing "+Math.abs(g)+" bytes.")},prepareReader:function(k){this.reader=n(k)},load:function(k){this.prepareReader(k),this.readEndOfCentral(),this.readCentralDir(),this.readLocalFiles()}},s.exports=c},{"./reader/readerFor":22,"./signature":23,"./support":30,"./utils":32,"./zipEntry":34}],34:[function(e,s,i){var n=e("./reader/readerFor"),o=e("./utils"),a=e("./compressedObject"),h=e("./crc32"),f=e("./utf8"),c=e("./compressions"),k=e("./support");function b(d,g){this.options=d,this.loadOptions=g}b.prototype={isEncrypted:function(){return(1&this.bitFlag)==1},useUTF8:function(){return(2048&this.bitFlag)==2048},readLocalPart:function(d){var g,_;if(d.skip(22),this.fileNameLength=d.readInt(2),_=d.readInt(2),this.fileName=d.readData(this.fileNameLength),d.skip(_),this.compressedSize===-1||this.uncompressedSize===-1)throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");if((g=(function(m){for(var p in c)if(Object.prototype.hasOwnProperty.call(c,p)&&c[p].magic===m)return c[p];return null})(this.compressionMethod))===null)throw new Error("Corrupted zip : compression "+o.pretty(this.compressionMethod)+" unknown (inner file : "+o.transformTo("string",this.fileName)+")");this.decompressed=new a(this.compressedSize,this.uncompressedSize,this.crc32,g,d.readData(this.compressedSize))},readCentralPart:function(d){this.versionMadeBy=d.readInt(2),d.skip(2),this.bitFlag=d.readInt(2),this.compressionMethod=d.readString(2),this.date=d.readDate(),this.crc32=d.readInt(4),this.compressedSize=d.readInt(4),this.uncompressedSize=d.readInt(4);var g=d.readInt(2);if(this.extraFieldsLength=d.readInt(2),this.fileCommentLength=d.readInt(2),this.diskNumberStart=d.readInt(2),this.internalFileAttributes=d.readInt(2),this.externalFileAttributes=d.readInt(4),this.localHeaderOffset=d.readInt(4),this.isEncrypted())throw new Error("Encrypted zip are not supported");d.skip(g),this.readExtraFields(d),this.parseZIP64ExtraField(d),this.fileComment=d.readData(this.fileCommentLength)},processAttributes:function(){this.unixPermissions=null,this.dosPermissions=null;var d=this.versionMadeBy>>8;this.dir=!!(16&this.externalFileAttributes),d==0&&(this.dosPermissions=63&this.externalFileAttributes),d==3&&(this.unixPermissions=this.externalFileAttributes>>16&65535),this.dir||this.fileNameStr.slice(-1)!=="/"||(this.dir=!0)},parseZIP64ExtraField:function(){if(this.extraFields[1]){var d=n(this.extraFields[1].value);this.uncompressedSize===o.MAX_VALUE_32BITS&&(this.uncompressedSize=d.readInt(8)),this.compressedSize===o.MAX_VALUE_32BITS&&(this.compressedSize=d.readInt(8)),this.localHeaderOffset===o.MAX_VALUE_32BITS&&(this.localHeaderOffset=d.readInt(8)),this.diskNumberStart===o.MAX_VALUE_32BITS&&(this.diskNumberStart=d.readInt(4))}},readExtraFields:function(d){var g,_,m,p=d.index+this.extraFieldsLength;for(this.extraFields||(this.extraFields={});d.index+4<p;)g=d.readInt(2),_=d.readInt(2),m=d.readData(_),this.extraFields[g]={id:g,length:_,value:m};d.setIndex(p)},handleUTF8:function(){var d=k.uint8array?"uint8array":"array";if(this.useUTF8())this.fileNameStr=f.utf8decode(this.fileName),this.fileCommentStr=f.utf8decode(this.fileComment);else{var g=this.findExtraFieldUnicodePath();if(g!==null)this.fileNameStr=g;else{var _=o.transformTo(d,this.fileName);this.fileNameStr=this.loadOptions.decodeFileName(_)}var m=this.findExtraFieldUnicodeComment();if(m!==null)this.fileCommentStr=m;else{var p=o.transformTo(d,this.fileComment);this.fileCommentStr=this.loadOptions.decodeFileName(p)}}},findExtraFieldUnicodePath:function(){var d=this.extraFields[28789];if(d){var g=n(d.value);return g.readInt(1)!==1||h(this.fileName)!==g.readInt(4)?null:f.utf8decode(g.readData(d.length-5))}return null},findExtraFieldUnicodeComment:function(){var d=this.extraFields[25461];if(d){var g=n(d.value);return g.readInt(1)!==1||h(this.fileComment)!==g.readInt(4)?null:f.utf8decode(g.readData(d.length-5))}return null}},s.exports=b},{"./compressedObject":2,"./compressions":3,"./crc32":4,"./reader/readerFor":22,"./support":30,"./utf8":31,"./utils":32}],35:[function(e,s,i){function n(g,_,m){this.name=g,this.dir=m.dir,this.date=m.date,this.comment=m.comment,this.unixPermissions=m.unixPermissions,this.dosPermissions=m.dosPermissions,this._data=_,this._dataBinary=m.binary,this.options={compression:m.compression,compressionOptions:m.compressionOptions}}var o=e("./stream/StreamHelper"),a=e("./stream/DataWorker"),h=e("./utf8"),f=e("./compressedObject"),c=e("./stream/GenericWorker");n.prototype={internalStream:function(g){var _=null,m="string";try{if(!g)throw new Error("No output type specified.");var p=(m=g.toLowerCase())==="string"||m==="text";m!=="binarystring"&&m!=="text"||(m="string"),_=this._decompressWorker();var v=!this._dataBinary;v&&!p&&(_=_.pipe(new h.Utf8EncodeWorker)),!v&&p&&(_=_.pipe(new h.Utf8DecodeWorker))}catch(x){(_=new c("error")).error(x)}return new o(_,m,"")},async:function(g,_){return this.internalStream(g).accumulate(_)},nodeStream:function(g,_){return this.internalStream(g||"nodebuffer").toNodejsStream(_)},_compressWorker:function(g,_){if(this._data instanceof f&&this._data.compression.magic===g.magic)return this._data.getCompressedWorker();var m=this._decompressWorker();return this._dataBinary||(m=m.pipe(new h.Utf8EncodeWorker)),f.createWorkerFrom(m,g,_)},_decompressWorker:function(){return this._data instanceof f?this._data.getContentWorker():this._data instanceof c?this._data:new a(this._data)}};for(var k=["asText","asBinary","asNodeBuffer","asUint8Array","asArrayBuffer"],b=function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},d=0;d<k.length;d++)n.prototype[k[d]]=b;s.exports=n},{"./compressedObject":2,"./stream/DataWorker":27,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31}],36:[function(e,s,i){(function(n){var o,a,h=n.MutationObserver||n.WebKitMutationObserver;if(h){var f=0,c=new h(g),k=n.document.createTextNode("");c.observe(k,{characterData:!0}),o=function(){k.data=f=++f%2}}else if(n.setImmediate||n.MessageChannel===void 0)o="document"in n&&"onreadystatechange"in n.document.createElement("script")?function(){var _=n.document.createElement("script");_.onreadystatechange=function(){g(),_.onreadystatechange=null,_.parentNode.removeChild(_),_=null},n.document.documentElement.appendChild(_)}:function(){setTimeout(g,0)};else{var b=new n.MessageChannel;b.port1.onmessage=g,o=function(){b.port2.postMessage(0)}}var d=[];function g(){var _,m;a=!0;for(var p=d.length;p;){for(m=d,d=[],_=-1;++_<p;)m[_]();p=d.length}a=!1}s.exports=function(_){d.push(_)!==1||a||o()}}).call(this,typeof je<"u"?je:typeof self<"u"?self:typeof window<"u"?window:{})},{}],37:[function(e,s,i){var n=e("immediate");function o(){}var a={},h=["REJECTED"],f=["FULFILLED"],c=["PENDING"];function k(p){if(typeof p!="function")throw new TypeError("resolver must be a function");this.state=c,this.queue=[],this.outcome=void 0,p!==o&&_(this,p)}function b(p,v,x){this.promise=p,typeof v=="function"&&(this.onFulfilled=v,this.callFulfilled=this.otherCallFulfilled),typeof x=="function"&&(this.onRejected=x,this.callRejected=this.otherCallRejected)}function d(p,v,x){n(function(){var S;try{S=v(x)}catch(I){return a.reject(p,I)}S===p?a.reject(p,new TypeError("Cannot resolve promise with itself")):a.resolve(p,S)})}function g(p){var v=p&&p.then;if(p&&(typeof p=="object"||typeof p=="function")&&typeof v=="function")return function(){v.apply(p,arguments)}}function _(p,v){var x=!1;function S(R){x||(x=!0,a.reject(p,R))}function I(R){x||(x=!0,a.resolve(p,R))}var B=m(function(){v(I,S)});B.status==="error"&&S(B.value)}function m(p,v){var x={};try{x.value=p(v),x.status="success"}catch(S){x.status="error",x.value=S}return x}(s.exports=k).prototype.finally=function(p){if(typeof p!="function")return this;var v=this.constructor;return this.then(function(x){return v.resolve(p()).then(function(){return x})},function(x){return v.resolve(p()).then(function(){throw x})})},k.prototype.catch=function(p){return this.then(null,p)},k.prototype.then=function(p,v){if(typeof p!="function"&&this.state===f||typeof v!="function"&&this.state===h)return this;var x=new this.constructor(o);return this.state!==c?d(x,this.state===f?p:v,this.outcome):this.queue.push(new b(x,p,v)),x},b.prototype.callFulfilled=function(p){a.resolve(this.promise,p)},b.prototype.otherCallFulfilled=function(p){d(this.promise,this.onFulfilled,p)},b.prototype.callRejected=function(p){a.reject(this.promise,p)},b.prototype.otherCallRejected=function(p){d(this.promise,this.onRejected,p)},a.resolve=function(p,v){var x=m(g,v);if(x.status==="error")return a.reject(p,x.value);var S=x.value;if(S)_(p,S);else{p.state=f,p.outcome=v;for(var I=-1,B=p.queue.length;++I<B;)p.queue[I].callFulfilled(v)}return p},a.reject=function(p,v){p.state=h,p.outcome=v;for(var x=-1,S=p.queue.length;++x<S;)p.queue[x].callRejected(v);return p},k.resolve=function(p){return p instanceof this?p:a.resolve(new this(o),p)},k.reject=function(p){var v=new this(o);return a.reject(v,p)},k.all=function(p){var v=this;if(Object.prototype.toString.call(p)!=="[object Array]")return this.reject(new TypeError("must be an array"));var x=p.length,S=!1;if(!x)return this.resolve([]);for(var I=new Array(x),B=0,R=-1,U=new this(o);++R<x;)T(p[R],R);return U;function T(F,j){v.resolve(F).then(function(A){I[j]=A,++B!==x||S||(S=!0,a.resolve(U,I))},function(A){S||(S=!0,a.reject(U,A))})}},k.race=function(p){var v=this;if(Object.prototype.toString.call(p)!=="[object Array]")return this.reject(new TypeError("must be an array"));var x=p.length,S=!1;if(!x)return this.resolve([]);for(var I=-1,B=new this(o);++I<x;)R=p[I],v.resolve(R).then(function(U){S||(S=!0,a.resolve(B,U))},function(U){S||(S=!0,a.reject(B,U))});var R;return B}},{immediate:36}],38:[function(e,s,i){var n={};(0,e("./lib/utils/common").assign)(n,e("./lib/deflate"),e("./lib/inflate"),e("./lib/zlib/constants")),s.exports=n},{"./lib/deflate":39,"./lib/inflate":40,"./lib/utils/common":41,"./lib/zlib/constants":44}],39:[function(e,s,i){var n=e("./zlib/deflate"),o=e("./utils/common"),a=e("./utils/strings"),h=e("./zlib/messages"),f=e("./zlib/zstream"),c=Object.prototype.toString,k=0,b=-1,d=0,g=8;function _(p){if(!(this instanceof _))return new _(p);this.options=o.assign({level:b,method:g,chunkSize:16384,windowBits:15,memLevel:8,strategy:d,to:""},p||{});var v=this.options;v.raw&&0<v.windowBits?v.windowBits=-v.windowBits:v.gzip&&0<v.windowBits&&v.windowBits<16&&(v.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new f,this.strm.avail_out=0;var x=n.deflateInit2(this.strm,v.level,v.method,v.windowBits,v.memLevel,v.strategy);if(x!==k)throw new Error(h[x]);if(v.header&&n.deflateSetHeader(this.strm,v.header),v.dictionary){var S;if(S=typeof v.dictionary=="string"?a.string2buf(v.dictionary):c.call(v.dictionary)==="[object ArrayBuffer]"?new Uint8Array(v.dictionary):v.dictionary,(x=n.deflateSetDictionary(this.strm,S))!==k)throw new Error(h[x]);this._dict_set=!0}}function m(p,v){var x=new _(v);if(x.push(p,!0),x.err)throw x.msg||h[x.err];return x.result}_.prototype.push=function(p,v){var x,S,I=this.strm,B=this.options.chunkSize;if(this.ended)return!1;S=v===~~v?v:v===!0?4:0,typeof p=="string"?I.input=a.string2buf(p):c.call(p)==="[object ArrayBuffer]"?I.input=new Uint8Array(p):I.input=p,I.next_in=0,I.avail_in=I.input.length;do{if(I.avail_out===0&&(I.output=new o.Buf8(B),I.next_out=0,I.avail_out=B),(x=n.deflate(I,S))!==1&&x!==k)return this.onEnd(x),!(this.ended=!0);I.avail_out!==0&&(I.avail_in!==0||S!==4&&S!==2)||(this.options.to==="string"?this.onData(a.buf2binstring(o.shrinkBuf(I.output,I.next_out))):this.onData(o.shrinkBuf(I.output,I.next_out)))}while((0<I.avail_in||I.avail_out===0)&&x!==1);return S===4?(x=n.deflateEnd(this.strm),this.onEnd(x),this.ended=!0,x===k):S!==2||(this.onEnd(k),!(I.avail_out=0))},_.prototype.onData=function(p){this.chunks.push(p)},_.prototype.onEnd=function(p){p===k&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=p,this.msg=this.strm.msg},i.Deflate=_,i.deflate=m,i.deflateRaw=function(p,v){return(v=v||{}).raw=!0,m(p,v)},i.gzip=function(p,v){return(v=v||{}).gzip=!0,m(p,v)}},{"./utils/common":41,"./utils/strings":42,"./zlib/deflate":46,"./zlib/messages":51,"./zlib/zstream":53}],40:[function(e,s,i){var n=e("./zlib/inflate"),o=e("./utils/common"),a=e("./utils/strings"),h=e("./zlib/constants"),f=e("./zlib/messages"),c=e("./zlib/zstream"),k=e("./zlib/gzheader"),b=Object.prototype.toString;function d(_){if(!(this instanceof d))return new d(_);this.options=o.assign({chunkSize:16384,windowBits:0,to:""},_||{});var m=this.options;m.raw&&0<=m.windowBits&&m.windowBits<16&&(m.windowBits=-m.windowBits,m.windowBits===0&&(m.windowBits=-15)),!(0<=m.windowBits&&m.windowBits<16)||_&&_.windowBits||(m.windowBits+=32),15<m.windowBits&&m.windowBits<48&&(15&m.windowBits)==0&&(m.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new c,this.strm.avail_out=0;var p=n.inflateInit2(this.strm,m.windowBits);if(p!==h.Z_OK)throw new Error(f[p]);this.header=new k,n.inflateGetHeader(this.strm,this.header)}function g(_,m){var p=new d(m);if(p.push(_,!0),p.err)throw p.msg||f[p.err];return p.result}d.prototype.push=function(_,m){var p,v,x,S,I,B,R=this.strm,U=this.options.chunkSize,T=this.options.dictionary,F=!1;if(this.ended)return!1;v=m===~~m?m:m===!0?h.Z_FINISH:h.Z_NO_FLUSH,typeof _=="string"?R.input=a.binstring2buf(_):b.call(_)==="[object ArrayBuffer]"?R.input=new Uint8Array(_):R.input=_,R.next_in=0,R.avail_in=R.input.length;do{if(R.avail_out===0&&(R.output=new o.Buf8(U),R.next_out=0,R.avail_out=U),(p=n.inflate(R,h.Z_NO_FLUSH))===h.Z_NEED_DICT&&T&&(B=typeof T=="string"?a.string2buf(T):b.call(T)==="[object ArrayBuffer]"?new Uint8Array(T):T,p=n.inflateSetDictionary(this.strm,B)),p===h.Z_BUF_ERROR&&F===!0&&(p=h.Z_OK,F=!1),p!==h.Z_STREAM_END&&p!==h.Z_OK)return this.onEnd(p),!(this.ended=!0);R.next_out&&(R.avail_out!==0&&p!==h.Z_STREAM_END&&(R.avail_in!==0||v!==h.Z_FINISH&&v!==h.Z_SYNC_FLUSH)||(this.options.to==="string"?(x=a.utf8border(R.output,R.next_out),S=R.next_out-x,I=a.buf2string(R.output,x),R.next_out=S,R.avail_out=U-S,S&&o.arraySet(R.output,R.output,x,S,0),this.onData(I)):this.onData(o.shrinkBuf(R.output,R.next_out)))),R.avail_in===0&&R.avail_out===0&&(F=!0)}while((0<R.avail_in||R.avail_out===0)&&p!==h.Z_STREAM_END);return p===h.Z_STREAM_END&&(v=h.Z_FINISH),v===h.Z_FINISH?(p=n.inflateEnd(this.strm),this.onEnd(p),this.ended=!0,p===h.Z_OK):v!==h.Z_SYNC_FLUSH||(this.onEnd(h.Z_OK),!(R.avail_out=0))},d.prototype.onData=function(_){this.chunks.push(_)},d.prototype.onEnd=function(_){_===h.Z_OK&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=_,this.msg=this.strm.msg},i.Inflate=d,i.inflate=g,i.inflateRaw=function(_,m){return(m=m||{}).raw=!0,g(_,m)},i.ungzip=g},{"./utils/common":41,"./utils/strings":42,"./zlib/constants":44,"./zlib/gzheader":47,"./zlib/inflate":49,"./zlib/messages":51,"./zlib/zstream":53}],41:[function(e,s,i){var n=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Int32Array<"u";i.assign=function(h){for(var f=Array.prototype.slice.call(arguments,1);f.length;){var c=f.shift();if(c){if(typeof c!="object")throw new TypeError(c+"must be non-object");for(var k in c)c.hasOwnProperty(k)&&(h[k]=c[k])}}return h},i.shrinkBuf=function(h,f){return h.length===f?h:h.subarray?h.subarray(0,f):(h.length=f,h)};var o={arraySet:function(h,f,c,k,b){if(f.subarray&&h.subarray)h.set(f.subarray(c,c+k),b);else for(var d=0;d<k;d++)h[b+d]=f[c+d]},flattenChunks:function(h){var f,c,k,b,d,g;for(f=k=0,c=h.length;f<c;f++)k+=h[f].length;for(g=new Uint8Array(k),f=b=0,c=h.length;f<c;f++)d=h[f],g.set(d,b),b+=d.length;return g}},a={arraySet:function(h,f,c,k,b){for(var d=0;d<k;d++)h[b+d]=f[c+d]},flattenChunks:function(h){return[].concat.apply([],h)}};i.setTyped=function(h){h?(i.Buf8=Uint8Array,i.Buf16=Uint16Array,i.Buf32=Int32Array,i.assign(i,o)):(i.Buf8=Array,i.Buf16=Array,i.Buf32=Array,i.assign(i,a))},i.setTyped(n)},{}],42:[function(e,s,i){var n=e("./common"),o=!0,a=!0;try{String.fromCharCode.apply(null,[0])}catch{o=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{a=!1}for(var h=new n.Buf8(256),f=0;f<256;f++)h[f]=252<=f?6:248<=f?5:240<=f?4:224<=f?3:192<=f?2:1;function c(k,b){if(b<65537&&(k.subarray&&a||!k.subarray&&o))return String.fromCharCode.apply(null,n.shrinkBuf(k,b));for(var d="",g=0;g<b;g++)d+=String.fromCharCode(k[g]);return d}h[254]=h[254]=1,i.string2buf=function(k){var b,d,g,_,m,p=k.length,v=0;for(_=0;_<p;_++)(64512&(d=k.charCodeAt(_)))==55296&&_+1<p&&(64512&(g=k.charCodeAt(_+1)))==56320&&(d=65536+(d-55296<<10)+(g-56320),_++),v+=d<128?1:d<2048?2:d<65536?3:4;for(b=new n.Buf8(v),_=m=0;m<v;_++)(64512&(d=k.charCodeAt(_)))==55296&&_+1<p&&(64512&(g=k.charCodeAt(_+1)))==56320&&(d=65536+(d-55296<<10)+(g-56320),_++),d<128?b[m++]=d:(d<2048?b[m++]=192|d>>>6:(d<65536?b[m++]=224|d>>>12:(b[m++]=240|d>>>18,b[m++]=128|d>>>12&63),b[m++]=128|d>>>6&63),b[m++]=128|63&d);return b},i.buf2binstring=function(k){return c(k,k.length)},i.binstring2buf=function(k){for(var b=new n.Buf8(k.length),d=0,g=b.length;d<g;d++)b[d]=k.charCodeAt(d);return b},i.buf2string=function(k,b){var d,g,_,m,p=b||k.length,v=new Array(2*p);for(d=g=0;d<p;)if((_=k[d++])<128)v[g++]=_;else if(4<(m=h[_]))v[g++]=65533,d+=m-1;else{for(_&=m===2?31:m===3?15:7;1<m&&d<p;)_=_<<6|63&k[d++],m--;1<m?v[g++]=65533:_<65536?v[g++]=_:(_-=65536,v[g++]=55296|_>>10&1023,v[g++]=56320|1023&_)}return c(v,g)},i.utf8border=function(k,b){var d;for((b=b||k.length)>k.length&&(b=k.length),d=b-1;0<=d&&(192&k[d])==128;)d--;return d<0||d===0?b:d+h[k[d]]>b?d:b}},{"./common":41}],43:[function(e,s,i){s.exports=function(n,o,a,h){for(var f=65535&n|0,c=n>>>16&65535|0,k=0;a!==0;){for(a-=k=2e3<a?2e3:a;c=c+(f=f+o[h++]|0)|0,--k;);f%=65521,c%=65521}return f|c<<16|0}},{}],44:[function(e,s,i){s.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],45:[function(e,s,i){var n=(function(){for(var o,a=[],h=0;h<256;h++){o=h;for(var f=0;f<8;f++)o=1&o?3988292384^o>>>1:o>>>1;a[h]=o}return a})();s.exports=function(o,a,h,f){var c=n,k=f+h;o^=-1;for(var b=f;b<k;b++)o=o>>>8^c[255&(o^a[b])];return-1^o}},{}],46:[function(e,s,i){var n,o=e("../utils/common"),a=e("./trees"),h=e("./adler32"),f=e("./crc32"),c=e("./messages"),k=0,b=4,d=0,g=-2,_=-1,m=4,p=2,v=8,x=9,S=286,I=30,B=19,R=2*S+1,U=15,T=3,F=258,j=F+T+1,A=42,P=113,u=1,Z=2,Q=3,$=4;function et(l,E){return l.msg=c[E],E}function H(l){return(l<<1)-(4<l?9:0)}function V(l){for(var E=l.length;0<=--E;)l[E]=0}function N(l){var E=l.state,C=E.pending;C>l.avail_out&&(C=l.avail_out),C!==0&&(o.arraySet(l.output,E.pending_buf,E.pending_out,C,l.next_out),l.next_out+=C,E.pending_out+=C,l.total_out+=C,l.avail_out-=C,E.pending-=C,E.pending===0&&(E.pending_out=0))}function O(l,E){a._tr_flush_block(l,0<=l.block_start?l.block_start:-1,l.strstart-l.block_start,E),l.block_start=l.strstart,N(l.strm)}function q(l,E){l.pending_buf[l.pending++]=E}function Y(l,E){l.pending_buf[l.pending++]=E>>>8&255,l.pending_buf[l.pending++]=255&E}function K(l,E){var C,y,w=l.max_chain_length,z=l.strstart,L=l.prev_length,M=l.nice_match,D=l.strstart>l.w_size-j?l.strstart-(l.w_size-j):0,W=l.window,X=l.w_mask,G=l.prev,J=l.strstart+F,ot=W[z+L-1],rt=W[z+L];l.prev_length>=l.good_match&&(w>>=2),M>l.lookahead&&(M=l.lookahead);do if(W[(C=E)+L]===rt&&W[C+L-1]===ot&&W[C]===W[z]&&W[++C]===W[z+1]){z+=2,C++;do;while(W[++z]===W[++C]&&W[++z]===W[++C]&&W[++z]===W[++C]&&W[++z]===W[++C]&&W[++z]===W[++C]&&W[++z]===W[++C]&&W[++z]===W[++C]&&W[++z]===W[++C]&&z<J);if(y=F-(J-z),z=J-F,L<y){if(l.match_start=E,M<=(L=y))break;ot=W[z+L-1],rt=W[z+L]}}while((E=G[E&X])>D&&--w!=0);return L<=l.lookahead?L:l.lookahead}function dt(l){var E,C,y,w,z,L,M,D,W,X,G=l.w_size;do{if(w=l.window_size-l.lookahead-l.strstart,l.strstart>=G+(G-j)){for(o.arraySet(l.window,l.window,G,G,0),l.match_start-=G,l.strstart-=G,l.block_start-=G,E=C=l.hash_size;y=l.head[--E],l.head[E]=G<=y?y-G:0,--C;);for(E=C=G;y=l.prev[--E],l.prev[E]=G<=y?y-G:0,--C;);w+=G}if(l.strm.avail_in===0)break;if(L=l.strm,M=l.window,D=l.strstart+l.lookahead,W=w,X=void 0,X=L.avail_in,W<X&&(X=W),C=X===0?0:(L.avail_in-=X,o.arraySet(M,L.input,L.next_in,X,D),L.state.wrap===1?L.adler=h(L.adler,M,X,D):L.state.wrap===2&&(L.adler=f(L.adler,M,X,D)),L.next_in+=X,L.total_in+=X,X),l.lookahead+=C,l.lookahead+l.insert>=T)for(z=l.strstart-l.insert,l.ins_h=l.window[z],l.ins_h=(l.ins_h<<l.hash_shift^l.window[z+1])&l.hash_mask;l.insert&&(l.ins_h=(l.ins_h<<l.hash_shift^l.window[z+T-1])&l.hash_mask,l.prev[z&l.w_mask]=l.head[l.ins_h],l.head[l.ins_h]=z,z++,l.insert--,!(l.lookahead+l.insert<T)););}while(l.lookahead<j&&l.strm.avail_in!==0)}function _t(l,E){for(var C,y;;){if(l.lookahead<j){if(dt(l),l.lookahead<j&&E===k)return u;if(l.lookahead===0)break}if(C=0,l.lookahead>=T&&(l.ins_h=(l.ins_h<<l.hash_shift^l.window[l.strstart+T-1])&l.hash_mask,C=l.prev[l.strstart&l.w_mask]=l.head[l.ins_h],l.head[l.ins_h]=l.strstart),C!==0&&l.strstart-C<=l.w_size-j&&(l.match_length=K(l,C)),l.match_length>=T)if(y=a._tr_tally(l,l.strstart-l.match_start,l.match_length-T),l.lookahead-=l.match_length,l.match_length<=l.max_lazy_match&&l.lookahead>=T){for(l.match_length--;l.strstart++,l.ins_h=(l.ins_h<<l.hash_shift^l.window[l.strstart+T-1])&l.hash_mask,C=l.prev[l.strstart&l.w_mask]=l.head[l.ins_h],l.head[l.ins_h]=l.strstart,--l.match_length!=0;);l.strstart++}else l.strstart+=l.match_length,l.match_length=0,l.ins_h=l.window[l.strstart],l.ins_h=(l.ins_h<<l.hash_shift^l.window[l.strstart+1])&l.hash_mask;else y=a._tr_tally(l,0,l.window[l.strstart]),l.lookahead--,l.strstart++;if(y&&(O(l,!1),l.strm.avail_out===0))return u}return l.insert=l.strstart<T-1?l.strstart:T-1,E===b?(O(l,!0),l.strm.avail_out===0?Q:$):l.last_lit&&(O(l,!1),l.strm.avail_out===0)?u:Z}function nt(l,E){for(var C,y,w;;){if(l.lookahead<j){if(dt(l),l.lookahead<j&&E===k)return u;if(l.lookahead===0)break}if(C=0,l.lookahead>=T&&(l.ins_h=(l.ins_h<<l.hash_shift^l.window[l.strstart+T-1])&l.hash_mask,C=l.prev[l.strstart&l.w_mask]=l.head[l.ins_h],l.head[l.ins_h]=l.strstart),l.prev_length=l.match_length,l.prev_match=l.match_start,l.match_length=T-1,C!==0&&l.prev_length<l.max_lazy_match&&l.strstart-C<=l.w_size-j&&(l.match_length=K(l,C),l.match_length<=5&&(l.strategy===1||l.match_length===T&&4096<l.strstart-l.match_start)&&(l.match_length=T-1)),l.prev_length>=T&&l.match_length<=l.prev_length){for(w=l.strstart+l.lookahead-T,y=a._tr_tally(l,l.strstart-1-l.prev_match,l.prev_length-T),l.lookahead-=l.prev_length-1,l.prev_length-=2;++l.strstart<=w&&(l.ins_h=(l.ins_h<<l.hash_shift^l.window[l.strstart+T-1])&l.hash_mask,C=l.prev[l.strstart&l.w_mask]=l.head[l.ins_h],l.head[l.ins_h]=l.strstart),--l.prev_length!=0;);if(l.match_available=0,l.match_length=T-1,l.strstart++,y&&(O(l,!1),l.strm.avail_out===0))return u}else if(l.match_available){if((y=a._tr_tally(l,0,l.window[l.strstart-1]))&&O(l,!1),l.strstart++,l.lookahead--,l.strm.avail_out===0)return u}else l.match_available=1,l.strstart++,l.lookahead--}return l.match_available&&(y=a._tr_tally(l,0,l.window[l.strstart-1]),l.match_available=0),l.insert=l.strstart<T-1?l.strstart:T-1,E===b?(O(l,!0),l.strm.avail_out===0?Q:$):l.last_lit&&(O(l,!1),l.strm.avail_out===0)?u:Z}function at(l,E,C,y,w){this.good_length=l,this.max_lazy=E,this.nice_length=C,this.max_chain=y,this.func=w}function ut(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=v,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new o.Buf16(2*R),this.dyn_dtree=new o.Buf16(2*(2*I+1)),this.bl_tree=new o.Buf16(2*(2*B+1)),V(this.dyn_ltree),V(this.dyn_dtree),V(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new o.Buf16(U+1),this.heap=new o.Buf16(2*S+1),V(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new o.Buf16(2*S+1),V(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function lt(l){var E;return l&&l.state?(l.total_in=l.total_out=0,l.data_type=p,(E=l.state).pending=0,E.pending_out=0,E.wrap<0&&(E.wrap=-E.wrap),E.status=E.wrap?A:P,l.adler=E.wrap===2?0:1,E.last_flush=k,a._tr_init(E),d):et(l,g)}function At(l){var E=lt(l);return E===d&&(function(C){C.window_size=2*C.w_size,V(C.head),C.max_lazy_match=n[C.level].max_lazy,C.good_match=n[C.level].good_length,C.nice_match=n[C.level].nice_length,C.max_chain_length=n[C.level].max_chain,C.strstart=0,C.block_start=0,C.lookahead=0,C.insert=0,C.match_length=C.prev_length=T-1,C.match_available=0,C.ins_h=0})(l.state),E}function bt(l,E,C,y,w,z){if(!l)return g;var L=1;if(E===_&&(E=6),y<0?(L=0,y=-y):15<y&&(L=2,y-=16),w<1||x<w||C!==v||y<8||15<y||E<0||9<E||z<0||m<z)return et(l,g);y===8&&(y=9);var M=new ut;return(l.state=M).strm=l,M.wrap=L,M.gzhead=null,M.w_bits=y,M.w_size=1<<M.w_bits,M.w_mask=M.w_size-1,M.hash_bits=w+7,M.hash_size=1<<M.hash_bits,M.hash_mask=M.hash_size-1,M.hash_shift=~~((M.hash_bits+T-1)/T),M.window=new o.Buf8(2*M.w_size),M.head=new o.Buf16(M.hash_size),M.prev=new o.Buf16(M.w_size),M.lit_bufsize=1<<w+6,M.pending_buf_size=4*M.lit_bufsize,M.pending_buf=new o.Buf8(M.pending_buf_size),M.d_buf=1*M.lit_bufsize,M.l_buf=3*M.lit_bufsize,M.level=E,M.strategy=z,M.method=C,At(l)}n=[new at(0,0,0,0,function(l,E){var C=65535;for(C>l.pending_buf_size-5&&(C=l.pending_buf_size-5);;){if(l.lookahead<=1){if(dt(l),l.lookahead===0&&E===k)return u;if(l.lookahead===0)break}l.strstart+=l.lookahead,l.lookahead=0;var y=l.block_start+C;if((l.strstart===0||l.strstart>=y)&&(l.lookahead=l.strstart-y,l.strstart=y,O(l,!1),l.strm.avail_out===0)||l.strstart-l.block_start>=l.w_size-j&&(O(l,!1),l.strm.avail_out===0))return u}return l.insert=0,E===b?(O(l,!0),l.strm.avail_out===0?Q:$):(l.strstart>l.block_start&&(O(l,!1),l.strm.avail_out),u)}),new at(4,4,8,4,_t),new at(4,5,16,8,_t),new at(4,6,32,32,_t),new at(4,4,16,16,nt),new at(8,16,32,32,nt),new at(8,16,128,128,nt),new at(8,32,128,256,nt),new at(32,128,258,1024,nt),new at(32,258,258,4096,nt)],i.deflateInit=function(l,E){return bt(l,E,v,15,8,0)},i.deflateInit2=bt,i.deflateReset=At,i.deflateResetKeep=lt,i.deflateSetHeader=function(l,E){return l&&l.state?l.state.wrap!==2?g:(l.state.gzhead=E,d):g},i.deflate=function(l,E){var C,y,w,z;if(!l||!l.state||5<E||E<0)return l?et(l,g):g;if(y=l.state,!l.output||!l.input&&l.avail_in!==0||y.status===666&&E!==b)return et(l,l.avail_out===0?-5:g);if(y.strm=l,C=y.last_flush,y.last_flush=E,y.status===A)if(y.wrap===2)l.adler=0,q(y,31),q(y,139),q(y,8),y.gzhead?(q(y,(y.gzhead.text?1:0)+(y.gzhead.hcrc?2:0)+(y.gzhead.extra?4:0)+(y.gzhead.name?8:0)+(y.gzhead.comment?16:0)),q(y,255&y.gzhead.time),q(y,y.gzhead.time>>8&255),q(y,y.gzhead.time>>16&255),q(y,y.gzhead.time>>24&255),q(y,y.level===9?2:2<=y.strategy||y.level<2?4:0),q(y,255&y.gzhead.os),y.gzhead.extra&&y.gzhead.extra.length&&(q(y,255&y.gzhead.extra.length),q(y,y.gzhead.extra.length>>8&255)),y.gzhead.hcrc&&(l.adler=f(l.adler,y.pending_buf,y.pending,0)),y.gzindex=0,y.status=69):(q(y,0),q(y,0),q(y,0),q(y,0),q(y,0),q(y,y.level===9?2:2<=y.strategy||y.level<2?4:0),q(y,3),y.status=P);else{var L=v+(y.w_bits-8<<4)<<8;L|=(2<=y.strategy||y.level<2?0:y.level<6?1:y.level===6?2:3)<<6,y.strstart!==0&&(L|=32),L+=31-L%31,y.status=P,Y(y,L),y.strstart!==0&&(Y(y,l.adler>>>16),Y(y,65535&l.adler)),l.adler=1}if(y.status===69)if(y.gzhead.extra){for(w=y.pending;y.gzindex<(65535&y.gzhead.extra.length)&&(y.pending!==y.pending_buf_size||(y.gzhead.hcrc&&y.pending>w&&(l.adler=f(l.adler,y.pending_buf,y.pending-w,w)),N(l),w=y.pending,y.pending!==y.pending_buf_size));)q(y,255&y.gzhead.extra[y.gzindex]),y.gzindex++;y.gzhead.hcrc&&y.pending>w&&(l.adler=f(l.adler,y.pending_buf,y.pending-w,w)),y.gzindex===y.gzhead.extra.length&&(y.gzindex=0,y.status=73)}else y.status=73;if(y.status===73)if(y.gzhead.name){w=y.pending;do{if(y.pending===y.pending_buf_size&&(y.gzhead.hcrc&&y.pending>w&&(l.adler=f(l.adler,y.pending_buf,y.pending-w,w)),N(l),w=y.pending,y.pending===y.pending_buf_size)){z=1;break}z=y.gzindex<y.gzhead.name.length?255&y.gzhead.name.charCodeAt(y.gzindex++):0,q(y,z)}while(z!==0);y.gzhead.hcrc&&y.pending>w&&(l.adler=f(l.adler,y.pending_buf,y.pending-w,w)),z===0&&(y.gzindex=0,y.status=91)}else y.status=91;if(y.status===91)if(y.gzhead.comment){w=y.pending;do{if(y.pending===y.pending_buf_size&&(y.gzhead.hcrc&&y.pending>w&&(l.adler=f(l.adler,y.pending_buf,y.pending-w,w)),N(l),w=y.pending,y.pending===y.pending_buf_size)){z=1;break}z=y.gzindex<y.gzhead.comment.length?255&y.gzhead.comment.charCodeAt(y.gzindex++):0,q(y,z)}while(z!==0);y.gzhead.hcrc&&y.pending>w&&(l.adler=f(l.adler,y.pending_buf,y.pending-w,w)),z===0&&(y.status=103)}else y.status=103;if(y.status===103&&(y.gzhead.hcrc?(y.pending+2>y.pending_buf_size&&N(l),y.pending+2<=y.pending_buf_size&&(q(y,255&l.adler),q(y,l.adler>>8&255),l.adler=0,y.status=P)):y.status=P),y.pending!==0){if(N(l),l.avail_out===0)return y.last_flush=-1,d}else if(l.avail_in===0&&H(E)<=H(C)&&E!==b)return et(l,-5);if(y.status===666&&l.avail_in!==0)return et(l,-5);if(l.avail_in!==0||y.lookahead!==0||E!==k&&y.status!==666){var M=y.strategy===2?(function(D,W){for(var X;;){if(D.lookahead===0&&(dt(D),D.lookahead===0)){if(W===k)return u;break}if(D.match_length=0,X=a._tr_tally(D,0,D.window[D.strstart]),D.lookahead--,D.strstart++,X&&(O(D,!1),D.strm.avail_out===0))return u}return D.insert=0,W===b?(O(D,!0),D.strm.avail_out===0?Q:$):D.last_lit&&(O(D,!1),D.strm.avail_out===0)?u:Z})(y,E):y.strategy===3?(function(D,W){for(var X,G,J,ot,rt=D.window;;){if(D.lookahead<=F){if(dt(D),D.lookahead<=F&&W===k)return u;if(D.lookahead===0)break}if(D.match_length=0,D.lookahead>=T&&0<D.strstart&&(G=rt[J=D.strstart-1])===rt[++J]&&G===rt[++J]&&G===rt[++J]){ot=D.strstart+F;do;while(G===rt[++J]&&G===rt[++J]&&G===rt[++J]&&G===rt[++J]&&G===rt[++J]&&G===rt[++J]&&G===rt[++J]&&G===rt[++J]&&J<ot);D.match_length=F-(ot-J),D.match_length>D.lookahead&&(D.match_length=D.lookahead)}if(D.match_length>=T?(X=a._tr_tally(D,1,D.match_length-T),D.lookahead-=D.match_length,D.strstart+=D.match_length,D.match_length=0):(X=a._tr_tally(D,0,D.window[D.strstart]),D.lookahead--,D.strstart++),X&&(O(D,!1),D.strm.avail_out===0))return u}return D.insert=0,W===b?(O(D,!0),D.strm.avail_out===0?Q:$):D.last_lit&&(O(D,!1),D.strm.avail_out===0)?u:Z})(y,E):n[y.level].func(y,E);if(M!==Q&&M!==$||(y.status=666),M===u||M===Q)return l.avail_out===0&&(y.last_flush=-1),d;if(M===Z&&(E===1?a._tr_align(y):E!==5&&(a._tr_stored_block(y,0,0,!1),E===3&&(V(y.head),y.lookahead===0&&(y.strstart=0,y.block_start=0,y.insert=0))),N(l),l.avail_out===0))return y.last_flush=-1,d}return E!==b?d:y.wrap<=0?1:(y.wrap===2?(q(y,255&l.adler),q(y,l.adler>>8&255),q(y,l.adler>>16&255),q(y,l.adler>>24&255),q(y,255&l.total_in),q(y,l.total_in>>8&255),q(y,l.total_in>>16&255),q(y,l.total_in>>24&255)):(Y(y,l.adler>>>16),Y(y,65535&l.adler)),N(l),0<y.wrap&&(y.wrap=-y.wrap),y.pending!==0?d:1)},i.deflateEnd=function(l){var E;return l&&l.state?(E=l.state.status)!==A&&E!==69&&E!==73&&E!==91&&E!==103&&E!==P&&E!==666?et(l,g):(l.state=null,E===P?et(l,-3):d):g},i.deflateSetDictionary=function(l,E){var C,y,w,z,L,M,D,W,X=E.length;if(!l||!l.state||(z=(C=l.state).wrap)===2||z===1&&C.status!==A||C.lookahead)return g;for(z===1&&(l.adler=h(l.adler,E,X,0)),C.wrap=0,X>=C.w_size&&(z===0&&(V(C.head),C.strstart=0,C.block_start=0,C.insert=0),W=new o.Buf8(C.w_size),o.arraySet(W,E,X-C.w_size,C.w_size,0),E=W,X=C.w_size),L=l.avail_in,M=l.next_in,D=l.input,l.avail_in=X,l.next_in=0,l.input=E,dt(C);C.lookahead>=T;){for(y=C.strstart,w=C.lookahead-(T-1);C.ins_h=(C.ins_h<<C.hash_shift^C.window[y+T-1])&C.hash_mask,C.prev[y&C.w_mask]=C.head[C.ins_h],C.head[C.ins_h]=y,y++,--w;);C.strstart=y,C.lookahead=T-1,dt(C)}return C.strstart+=C.lookahead,C.block_start=C.strstart,C.insert=C.lookahead,C.lookahead=0,C.match_length=C.prev_length=T-1,C.match_available=0,l.next_in=M,l.input=D,l.avail_in=L,C.wrap=z,d},i.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./messages":51,"./trees":52}],47:[function(e,s,i){s.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],48:[function(e,s,i){s.exports=function(n,o){var a,h,f,c,k,b,d,g,_,m,p,v,x,S,I,B,R,U,T,F,j,A,P,u,Z;a=n.state,h=n.next_in,u=n.input,f=h+(n.avail_in-5),c=n.next_out,Z=n.output,k=c-(o-n.avail_out),b=c+(n.avail_out-257),d=a.dmax,g=a.wsize,_=a.whave,m=a.wnext,p=a.window,v=a.hold,x=a.bits,S=a.lencode,I=a.distcode,B=(1<<a.lenbits)-1,R=(1<<a.distbits)-1;t:do{x<15&&(v+=u[h++]<<x,x+=8,v+=u[h++]<<x,x+=8),U=S[v&B];e:for(;;){if(v>>>=T=U>>>24,x-=T,(T=U>>>16&255)===0)Z[c++]=65535&U;else{if(!(16&T)){if((64&T)==0){U=S[(65535&U)+(v&(1<<T)-1)];continue e}if(32&T){a.mode=12;break t}n.msg="invalid literal/length code",a.mode=30;break t}F=65535&U,(T&=15)&&(x<T&&(v+=u[h++]<<x,x+=8),F+=v&(1<<T)-1,v>>>=T,x-=T),x<15&&(v+=u[h++]<<x,x+=8,v+=u[h++]<<x,x+=8),U=I[v&R];n:for(;;){if(v>>>=T=U>>>24,x-=T,!(16&(T=U>>>16&255))){if((64&T)==0){U=I[(65535&U)+(v&(1<<T)-1)];continue n}n.msg="invalid distance code",a.mode=30;break t}if(j=65535&U,x<(T&=15)&&(v+=u[h++]<<x,(x+=8)<T&&(v+=u[h++]<<x,x+=8)),d<(j+=v&(1<<T)-1)){n.msg="invalid distance too far back",a.mode=30;break t}if(v>>>=T,x-=T,(T=c-k)<j){if(_<(T=j-T)&&a.sane){n.msg="invalid distance too far back",a.mode=30;break t}if(P=p,(A=0)===m){if(A+=g-T,T<F){for(F-=T;Z[c++]=p[A++],--T;);A=c-j,P=Z}}else if(m<T){if(A+=g+m-T,(T-=m)<F){for(F-=T;Z[c++]=p[A++],--T;);if(A=0,m<F){for(F-=T=m;Z[c++]=p[A++],--T;);A=c-j,P=Z}}}else if(A+=m-T,T<F){for(F-=T;Z[c++]=p[A++],--T;);A=c-j,P=Z}for(;2<F;)Z[c++]=P[A++],Z[c++]=P[A++],Z[c++]=P[A++],F-=3;F&&(Z[c++]=P[A++],1<F&&(Z[c++]=P[A++]))}else{for(A=c-j;Z[c++]=Z[A++],Z[c++]=Z[A++],Z[c++]=Z[A++],2<(F-=3););F&&(Z[c++]=Z[A++],1<F&&(Z[c++]=Z[A++]))}break}}break}}while(h<f&&c<b);h-=F=x>>3,v&=(1<<(x-=F<<3))-1,n.next_in=h,n.next_out=c,n.avail_in=h<f?f-h+5:5-(h-f),n.avail_out=c<b?b-c+257:257-(c-b),a.hold=v,a.bits=x}},{}],49:[function(e,s,i){var n=e("../utils/common"),o=e("./adler32"),a=e("./crc32"),h=e("./inffast"),f=e("./inftrees"),c=1,k=2,b=0,d=-2,g=1,_=852,m=592;function p(A){return(A>>>24&255)+(A>>>8&65280)+((65280&A)<<8)+((255&A)<<24)}function v(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new n.Buf16(320),this.work=new n.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function x(A){var P;return A&&A.state?(P=A.state,A.total_in=A.total_out=P.total=0,A.msg="",P.wrap&&(A.adler=1&P.wrap),P.mode=g,P.last=0,P.havedict=0,P.dmax=32768,P.head=null,P.hold=0,P.bits=0,P.lencode=P.lendyn=new n.Buf32(_),P.distcode=P.distdyn=new n.Buf32(m),P.sane=1,P.back=-1,b):d}function S(A){var P;return A&&A.state?((P=A.state).wsize=0,P.whave=0,P.wnext=0,x(A)):d}function I(A,P){var u,Z;return A&&A.state?(Z=A.state,P<0?(u=0,P=-P):(u=1+(P>>4),P<48&&(P&=15)),P&&(P<8||15<P)?d:(Z.window!==null&&Z.wbits!==P&&(Z.window=null),Z.wrap=u,Z.wbits=P,S(A))):d}function B(A,P){var u,Z;return A?(Z=new v,(A.state=Z).window=null,(u=I(A,P))!==b&&(A.state=null),u):d}var R,U,T=!0;function F(A){if(T){var P;for(R=new n.Buf32(512),U=new n.Buf32(32),P=0;P<144;)A.lens[P++]=8;for(;P<256;)A.lens[P++]=9;for(;P<280;)A.lens[P++]=7;for(;P<288;)A.lens[P++]=8;for(f(c,A.lens,0,288,R,0,A.work,{bits:9}),P=0;P<32;)A.lens[P++]=5;f(k,A.lens,0,32,U,0,A.work,{bits:5}),T=!1}A.lencode=R,A.lenbits=9,A.distcode=U,A.distbits=5}function j(A,P,u,Z){var Q,$=A.state;return $.window===null&&($.wsize=1<<$.wbits,$.wnext=0,$.whave=0,$.window=new n.Buf8($.wsize)),Z>=$.wsize?(n.arraySet($.window,P,u-$.wsize,$.wsize,0),$.wnext=0,$.whave=$.wsize):(Z<(Q=$.wsize-$.wnext)&&(Q=Z),n.arraySet($.window,P,u-Z,Q,$.wnext),(Z-=Q)?(n.arraySet($.window,P,u-Z,Z,0),$.wnext=Z,$.whave=$.wsize):($.wnext+=Q,$.wnext===$.wsize&&($.wnext=0),$.whave<$.wsize&&($.whave+=Q))),0}i.inflateReset=S,i.inflateReset2=I,i.inflateResetKeep=x,i.inflateInit=function(A){return B(A,15)},i.inflateInit2=B,i.inflate=function(A,P){var u,Z,Q,$,et,H,V,N,O,q,Y,K,dt,_t,nt,at,ut,lt,At,bt,l,E,C,y,w=0,z=new n.Buf8(4),L=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!A||!A.state||!A.output||!A.input&&A.avail_in!==0)return d;(u=A.state).mode===12&&(u.mode=13),et=A.next_out,Q=A.output,V=A.avail_out,$=A.next_in,Z=A.input,H=A.avail_in,N=u.hold,O=u.bits,q=H,Y=V,E=b;t:for(;;)switch(u.mode){case g:if(u.wrap===0){u.mode=13;break}for(;O<16;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(2&u.wrap&&N===35615){z[u.check=0]=255&N,z[1]=N>>>8&255,u.check=a(u.check,z,2,0),O=N=0,u.mode=2;break}if(u.flags=0,u.head&&(u.head.done=!1),!(1&u.wrap)||(((255&N)<<8)+(N>>8))%31){A.msg="incorrect header check",u.mode=30;break}if((15&N)!=8){A.msg="unknown compression method",u.mode=30;break}if(O-=4,l=8+(15&(N>>>=4)),u.wbits===0)u.wbits=l;else if(l>u.wbits){A.msg="invalid window size",u.mode=30;break}u.dmax=1<<l,A.adler=u.check=1,u.mode=512&N?10:12,O=N=0;break;case 2:for(;O<16;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(u.flags=N,(255&u.flags)!=8){A.msg="unknown compression method",u.mode=30;break}if(57344&u.flags){A.msg="unknown header flags set",u.mode=30;break}u.head&&(u.head.text=N>>8&1),512&u.flags&&(z[0]=255&N,z[1]=N>>>8&255,u.check=a(u.check,z,2,0)),O=N=0,u.mode=3;case 3:for(;O<32;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}u.head&&(u.head.time=N),512&u.flags&&(z[0]=255&N,z[1]=N>>>8&255,z[2]=N>>>16&255,z[3]=N>>>24&255,u.check=a(u.check,z,4,0)),O=N=0,u.mode=4;case 4:for(;O<16;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}u.head&&(u.head.xflags=255&N,u.head.os=N>>8),512&u.flags&&(z[0]=255&N,z[1]=N>>>8&255,u.check=a(u.check,z,2,0)),O=N=0,u.mode=5;case 5:if(1024&u.flags){for(;O<16;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}u.length=N,u.head&&(u.head.extra_len=N),512&u.flags&&(z[0]=255&N,z[1]=N>>>8&255,u.check=a(u.check,z,2,0)),O=N=0}else u.head&&(u.head.extra=null);u.mode=6;case 6:if(1024&u.flags&&(H<(K=u.length)&&(K=H),K&&(u.head&&(l=u.head.extra_len-u.length,u.head.extra||(u.head.extra=new Array(u.head.extra_len)),n.arraySet(u.head.extra,Z,$,K,l)),512&u.flags&&(u.check=a(u.check,Z,K,$)),H-=K,$+=K,u.length-=K),u.length))break t;u.length=0,u.mode=7;case 7:if(2048&u.flags){if(H===0)break t;for(K=0;l=Z[$+K++],u.head&&l&&u.length<65536&&(u.head.name+=String.fromCharCode(l)),l&&K<H;);if(512&u.flags&&(u.check=a(u.check,Z,K,$)),H-=K,$+=K,l)break t}else u.head&&(u.head.name=null);u.length=0,u.mode=8;case 8:if(4096&u.flags){if(H===0)break t;for(K=0;l=Z[$+K++],u.head&&l&&u.length<65536&&(u.head.comment+=String.fromCharCode(l)),l&&K<H;);if(512&u.flags&&(u.check=a(u.check,Z,K,$)),H-=K,$+=K,l)break t}else u.head&&(u.head.comment=null);u.mode=9;case 9:if(512&u.flags){for(;O<16;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(N!==(65535&u.check)){A.msg="header crc mismatch",u.mode=30;break}O=N=0}u.head&&(u.head.hcrc=u.flags>>9&1,u.head.done=!0),A.adler=u.check=0,u.mode=12;break;case 10:for(;O<32;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}A.adler=u.check=p(N),O=N=0,u.mode=11;case 11:if(u.havedict===0)return A.next_out=et,A.avail_out=V,A.next_in=$,A.avail_in=H,u.hold=N,u.bits=O,2;A.adler=u.check=1,u.mode=12;case 12:if(P===5||P===6)break t;case 13:if(u.last){N>>>=7&O,O-=7&O,u.mode=27;break}for(;O<3;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}switch(u.last=1&N,O-=1,3&(N>>>=1)){case 0:u.mode=14;break;case 1:if(F(u),u.mode=20,P!==6)break;N>>>=2,O-=2;break t;case 2:u.mode=17;break;case 3:A.msg="invalid block type",u.mode=30}N>>>=2,O-=2;break;case 14:for(N>>>=7&O,O-=7&O;O<32;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if((65535&N)!=(N>>>16^65535)){A.msg="invalid stored block lengths",u.mode=30;break}if(u.length=65535&N,O=N=0,u.mode=15,P===6)break t;case 15:u.mode=16;case 16:if(K=u.length){if(H<K&&(K=H),V<K&&(K=V),K===0)break t;n.arraySet(Q,Z,$,K,et),H-=K,$+=K,V-=K,et+=K,u.length-=K;break}u.mode=12;break;case 17:for(;O<14;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(u.nlen=257+(31&N),N>>>=5,O-=5,u.ndist=1+(31&N),N>>>=5,O-=5,u.ncode=4+(15&N),N>>>=4,O-=4,286<u.nlen||30<u.ndist){A.msg="too many length or distance symbols",u.mode=30;break}u.have=0,u.mode=18;case 18:for(;u.have<u.ncode;){for(;O<3;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}u.lens[L[u.have++]]=7&N,N>>>=3,O-=3}for(;u.have<19;)u.lens[L[u.have++]]=0;if(u.lencode=u.lendyn,u.lenbits=7,C={bits:u.lenbits},E=f(0,u.lens,0,19,u.lencode,0,u.work,C),u.lenbits=C.bits,E){A.msg="invalid code lengths set",u.mode=30;break}u.have=0,u.mode=19;case 19:for(;u.have<u.nlen+u.ndist;){for(;at=(w=u.lencode[N&(1<<u.lenbits)-1])>>>16&255,ut=65535&w,!((nt=w>>>24)<=O);){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(ut<16)N>>>=nt,O-=nt,u.lens[u.have++]=ut;else{if(ut===16){for(y=nt+2;O<y;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(N>>>=nt,O-=nt,u.have===0){A.msg="invalid bit length repeat",u.mode=30;break}l=u.lens[u.have-1],K=3+(3&N),N>>>=2,O-=2}else if(ut===17){for(y=nt+3;O<y;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}O-=nt,l=0,K=3+(7&(N>>>=nt)),N>>>=3,O-=3}else{for(y=nt+7;O<y;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}O-=nt,l=0,K=11+(127&(N>>>=nt)),N>>>=7,O-=7}if(u.have+K>u.nlen+u.ndist){A.msg="invalid bit length repeat",u.mode=30;break}for(;K--;)u.lens[u.have++]=l}}if(u.mode===30)break;if(u.lens[256]===0){A.msg="invalid code -- missing end-of-block",u.mode=30;break}if(u.lenbits=9,C={bits:u.lenbits},E=f(c,u.lens,0,u.nlen,u.lencode,0,u.work,C),u.lenbits=C.bits,E){A.msg="invalid literal/lengths set",u.mode=30;break}if(u.distbits=6,u.distcode=u.distdyn,C={bits:u.distbits},E=f(k,u.lens,u.nlen,u.ndist,u.distcode,0,u.work,C),u.distbits=C.bits,E){A.msg="invalid distances set",u.mode=30;break}if(u.mode=20,P===6)break t;case 20:u.mode=21;case 21:if(6<=H&&258<=V){A.next_out=et,A.avail_out=V,A.next_in=$,A.avail_in=H,u.hold=N,u.bits=O,h(A,Y),et=A.next_out,Q=A.output,V=A.avail_out,$=A.next_in,Z=A.input,H=A.avail_in,N=u.hold,O=u.bits,u.mode===12&&(u.back=-1);break}for(u.back=0;at=(w=u.lencode[N&(1<<u.lenbits)-1])>>>16&255,ut=65535&w,!((nt=w>>>24)<=O);){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(at&&(240&at)==0){for(lt=nt,At=at,bt=ut;at=(w=u.lencode[bt+((N&(1<<lt+At)-1)>>lt)])>>>16&255,ut=65535&w,!(lt+(nt=w>>>24)<=O);){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}N>>>=lt,O-=lt,u.back+=lt}if(N>>>=nt,O-=nt,u.back+=nt,u.length=ut,at===0){u.mode=26;break}if(32&at){u.back=-1,u.mode=12;break}if(64&at){A.msg="invalid literal/length code",u.mode=30;break}u.extra=15&at,u.mode=22;case 22:if(u.extra){for(y=u.extra;O<y;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}u.length+=N&(1<<u.extra)-1,N>>>=u.extra,O-=u.extra,u.back+=u.extra}u.was=u.length,u.mode=23;case 23:for(;at=(w=u.distcode[N&(1<<u.distbits)-1])>>>16&255,ut=65535&w,!((nt=w>>>24)<=O);){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if((240&at)==0){for(lt=nt,At=at,bt=ut;at=(w=u.distcode[bt+((N&(1<<lt+At)-1)>>lt)])>>>16&255,ut=65535&w,!(lt+(nt=w>>>24)<=O);){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}N>>>=lt,O-=lt,u.back+=lt}if(N>>>=nt,O-=nt,u.back+=nt,64&at){A.msg="invalid distance code",u.mode=30;break}u.offset=ut,u.extra=15&at,u.mode=24;case 24:if(u.extra){for(y=u.extra;O<y;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}u.offset+=N&(1<<u.extra)-1,N>>>=u.extra,O-=u.extra,u.back+=u.extra}if(u.offset>u.dmax){A.msg="invalid distance too far back",u.mode=30;break}u.mode=25;case 25:if(V===0)break t;if(K=Y-V,u.offset>K){if((K=u.offset-K)>u.whave&&u.sane){A.msg="invalid distance too far back",u.mode=30;break}dt=K>u.wnext?(K-=u.wnext,u.wsize-K):u.wnext-K,K>u.length&&(K=u.length),_t=u.window}else _t=Q,dt=et-u.offset,K=u.length;for(V<K&&(K=V),V-=K,u.length-=K;Q[et++]=_t[dt++],--K;);u.length===0&&(u.mode=21);break;case 26:if(V===0)break t;Q[et++]=u.length,V--,u.mode=21;break;case 27:if(u.wrap){for(;O<32;){if(H===0)break t;H--,N|=Z[$++]<<O,O+=8}if(Y-=V,A.total_out+=Y,u.total+=Y,Y&&(A.adler=u.check=u.flags?a(u.check,Q,Y,et-Y):o(u.check,Q,Y,et-Y)),Y=V,(u.flags?N:p(N))!==u.check){A.msg="incorrect data check",u.mode=30;break}O=N=0}u.mode=28;case 28:if(u.wrap&&u.flags){for(;O<32;){if(H===0)break t;H--,N+=Z[$++]<<O,O+=8}if(N!==(4294967295&u.total)){A.msg="incorrect length check",u.mode=30;break}O=N=0}u.mode=29;case 29:E=1;break t;case 30:E=-3;break t;case 31:return-4;default:return d}return A.next_out=et,A.avail_out=V,A.next_in=$,A.avail_in=H,u.hold=N,u.bits=O,(u.wsize||Y!==A.avail_out&&u.mode<30&&(u.mode<27||P!==4))&&j(A,A.output,A.next_out,Y-A.avail_out)?(u.mode=31,-4):(q-=A.avail_in,Y-=A.avail_out,A.total_in+=q,A.total_out+=Y,u.total+=Y,u.wrap&&Y&&(A.adler=u.check=u.flags?a(u.check,Q,Y,A.next_out-Y):o(u.check,Q,Y,A.next_out-Y)),A.data_type=u.bits+(u.last?64:0)+(u.mode===12?128:0)+(u.mode===20||u.mode===15?256:0),(q==0&&Y===0||P===4)&&E===b&&(E=-5),E)},i.inflateEnd=function(A){if(!A||!A.state)return d;var P=A.state;return P.window&&(P.window=null),A.state=null,b},i.inflateGetHeader=function(A,P){var u;return A&&A.state?(2&(u=A.state).wrap)==0?d:((u.head=P).done=!1,b):d},i.inflateSetDictionary=function(A,P){var u,Z=P.length;return A&&A.state?(u=A.state).wrap!==0&&u.mode!==11?d:u.mode===11&&o(1,P,Z,0)!==u.check?-3:j(A,P,Z,Z)?(u.mode=31,-4):(u.havedict=1,b):d},i.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./inffast":48,"./inftrees":50}],50:[function(e,s,i){var n=e("../utils/common"),o=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],a=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],h=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],f=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];s.exports=function(c,k,b,d,g,_,m,p){var v,x,S,I,B,R,U,T,F,j=p.bits,A=0,P=0,u=0,Z=0,Q=0,$=0,et=0,H=0,V=0,N=0,O=null,q=0,Y=new n.Buf16(16),K=new n.Buf16(16),dt=null,_t=0;for(A=0;A<=15;A++)Y[A]=0;for(P=0;P<d;P++)Y[k[b+P]]++;for(Q=j,Z=15;1<=Z&&Y[Z]===0;Z--);if(Z<Q&&(Q=Z),Z===0)return g[_++]=20971520,g[_++]=20971520,p.bits=1,0;for(u=1;u<Z&&Y[u]===0;u++);for(Q<u&&(Q=u),A=H=1;A<=15;A++)if(H<<=1,(H-=Y[A])<0)return-1;if(0<H&&(c===0||Z!==1))return-1;for(K[1]=0,A=1;A<15;A++)K[A+1]=K[A]+Y[A];for(P=0;P<d;P++)k[b+P]!==0&&(m[K[k[b+P]]++]=P);if(R=c===0?(O=dt=m,19):c===1?(O=o,q-=257,dt=a,_t-=257,256):(O=h,dt=f,-1),A=u,B=_,et=P=N=0,S=-1,I=(V=1<<($=Q))-1,c===1&&852<V||c===2&&592<V)return 1;for(;;){for(U=A-et,F=m[P]<R?(T=0,m[P]):m[P]>R?(T=dt[_t+m[P]],O[q+m[P]]):(T=96,0),v=1<<A-et,u=x=1<<$;g[B+(N>>et)+(x-=v)]=U<<24|T<<16|F|0,x!==0;);for(v=1<<A-1;N&v;)v>>=1;if(v!==0?(N&=v-1,N+=v):N=0,P++,--Y[A]==0){if(A===Z)break;A=k[b+m[P]]}if(Q<A&&(N&I)!==S){for(et===0&&(et=Q),B+=u,H=1<<($=A-et);$+et<Z&&!((H-=Y[$+et])<=0);)$++,H<<=1;if(V+=1<<$,c===1&&852<V||c===2&&592<V)return 1;g[S=N&I]=Q<<24|$<<16|B-_|0}}return N!==0&&(g[B+N]=A-et<<24|64<<16|0),p.bits=Q,0}},{"../utils/common":41}],51:[function(e,s,i){s.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],52:[function(e,s,i){var n=e("../utils/common"),o=0,a=1;function h(w){for(var z=w.length;0<=--z;)w[z]=0}var f=0,c=29,k=256,b=k+1+c,d=30,g=19,_=2*b+1,m=15,p=16,v=7,x=256,S=16,I=17,B=18,R=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],U=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],T=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],F=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],j=new Array(2*(b+2));h(j);var A=new Array(2*d);h(A);var P=new Array(512);h(P);var u=new Array(256);h(u);var Z=new Array(c);h(Z);var Q,$,et,H=new Array(d);function V(w,z,L,M,D){this.static_tree=w,this.extra_bits=z,this.extra_base=L,this.elems=M,this.max_length=D,this.has_stree=w&&w.length}function N(w,z){this.dyn_tree=w,this.max_code=0,this.stat_desc=z}function O(w){return w<256?P[w]:P[256+(w>>>7)]}function q(w,z){w.pending_buf[w.pending++]=255&z,w.pending_buf[w.pending++]=z>>>8&255}function Y(w,z,L){w.bi_valid>p-L?(w.bi_buf|=z<<w.bi_valid&65535,q(w,w.bi_buf),w.bi_buf=z>>p-w.bi_valid,w.bi_valid+=L-p):(w.bi_buf|=z<<w.bi_valid&65535,w.bi_valid+=L)}function K(w,z,L){Y(w,L[2*z],L[2*z+1])}function dt(w,z){for(var L=0;L|=1&w,w>>>=1,L<<=1,0<--z;);return L>>>1}function _t(w,z,L){var M,D,W=new Array(m+1),X=0;for(M=1;M<=m;M++)W[M]=X=X+L[M-1]<<1;for(D=0;D<=z;D++){var G=w[2*D+1];G!==0&&(w[2*D]=dt(W[G]++,G))}}function nt(w){var z;for(z=0;z<b;z++)w.dyn_ltree[2*z]=0;for(z=0;z<d;z++)w.dyn_dtree[2*z]=0;for(z=0;z<g;z++)w.bl_tree[2*z]=0;w.dyn_ltree[2*x]=1,w.opt_len=w.static_len=0,w.last_lit=w.matches=0}function at(w){8<w.bi_valid?q(w,w.bi_buf):0<w.bi_valid&&(w.pending_buf[w.pending++]=w.bi_buf),w.bi_buf=0,w.bi_valid=0}function ut(w,z,L,M){var D=2*z,W=2*L;return w[D]<w[W]||w[D]===w[W]&&M[z]<=M[L]}function lt(w,z,L){for(var M=w.heap[L],D=L<<1;D<=w.heap_len&&(D<w.heap_len&&ut(z,w.heap[D+1],w.heap[D],w.depth)&&D++,!ut(z,M,w.heap[D],w.depth));)w.heap[L]=w.heap[D],L=D,D<<=1;w.heap[L]=M}function At(w,z,L){var M,D,W,X,G=0;if(w.last_lit!==0)for(;M=w.pending_buf[w.d_buf+2*G]<<8|w.pending_buf[w.d_buf+2*G+1],D=w.pending_buf[w.l_buf+G],G++,M===0?K(w,D,z):(K(w,(W=u[D])+k+1,z),(X=R[W])!==0&&Y(w,D-=Z[W],X),K(w,W=O(--M),L),(X=U[W])!==0&&Y(w,M-=H[W],X)),G<w.last_lit;);K(w,x,z)}function bt(w,z){var L,M,D,W=z.dyn_tree,X=z.stat_desc.static_tree,G=z.stat_desc.has_stree,J=z.stat_desc.elems,ot=-1;for(w.heap_len=0,w.heap_max=_,L=0;L<J;L++)W[2*L]!==0?(w.heap[++w.heap_len]=ot=L,w.depth[L]=0):W[2*L+1]=0;for(;w.heap_len<2;)W[2*(D=w.heap[++w.heap_len]=ot<2?++ot:0)]=1,w.depth[D]=0,w.opt_len--,G&&(w.static_len-=X[2*D+1]);for(z.max_code=ot,L=w.heap_len>>1;1<=L;L--)lt(w,W,L);for(D=J;L=w.heap[1],w.heap[1]=w.heap[w.heap_len--],lt(w,W,1),M=w.heap[1],w.heap[--w.heap_max]=L,w.heap[--w.heap_max]=M,W[2*D]=W[2*L]+W[2*M],w.depth[D]=(w.depth[L]>=w.depth[M]?w.depth[L]:w.depth[M])+1,W[2*L+1]=W[2*M+1]=D,w.heap[1]=D++,lt(w,W,1),2<=w.heap_len;);w.heap[--w.heap_max]=w.heap[1],(function(rt,Et){var ze,Nt,Ce,ct,Ge,zn,Pt=Et.dyn_tree,ei=Et.max_code,so=Et.stat_desc.static_tree,oo=Et.stat_desc.has_stree,lo=Et.stat_desc.extra_bits,ni=Et.stat_desc.extra_base,Re=Et.stat_desc.max_length,Ye=0;for(ct=0;ct<=m;ct++)rt.bl_count[ct]=0;for(Pt[2*rt.heap[rt.heap_max]+1]=0,ze=rt.heap_max+1;ze<_;ze++)Re<(ct=Pt[2*Pt[2*(Nt=rt.heap[ze])+1]+1]+1)&&(ct=Re,Ye++),Pt[2*Nt+1]=ct,ei<Nt||(rt.bl_count[ct]++,Ge=0,ni<=Nt&&(Ge=lo[Nt-ni]),zn=Pt[2*Nt],rt.opt_len+=zn*(ct+Ge),oo&&(rt.static_len+=zn*(so[2*Nt+1]+Ge)));if(Ye!==0){do{for(ct=Re-1;rt.bl_count[ct]===0;)ct--;rt.bl_count[ct]--,rt.bl_count[ct+1]+=2,rt.bl_count[Re]--,Ye-=2}while(0<Ye);for(ct=Re;ct!==0;ct--)for(Nt=rt.bl_count[ct];Nt!==0;)ei<(Ce=rt.heap[--ze])||(Pt[2*Ce+1]!==ct&&(rt.opt_len+=(ct-Pt[2*Ce+1])*Pt[2*Ce],Pt[2*Ce+1]=ct),Nt--)}})(w,z),_t(W,ot,w.bl_count)}function l(w,z,L){var M,D,W=-1,X=z[1],G=0,J=7,ot=4;for(X===0&&(J=138,ot=3),z[2*(L+1)+1]=65535,M=0;M<=L;M++)D=X,X=z[2*(M+1)+1],++G<J&&D===X||(G<ot?w.bl_tree[2*D]+=G:D!==0?(D!==W&&w.bl_tree[2*D]++,w.bl_tree[2*S]++):G<=10?w.bl_tree[2*I]++:w.bl_tree[2*B]++,W=D,ot=(G=0)===X?(J=138,3):D===X?(J=6,3):(J=7,4))}function E(w,z,L){var M,D,W=-1,X=z[1],G=0,J=7,ot=4;for(X===0&&(J=138,ot=3),M=0;M<=L;M++)if(D=X,X=z[2*(M+1)+1],!(++G<J&&D===X)){if(G<ot)for(;K(w,D,w.bl_tree),--G!=0;);else D!==0?(D!==W&&(K(w,D,w.bl_tree),G--),K(w,S,w.bl_tree),Y(w,G-3,2)):G<=10?(K(w,I,w.bl_tree),Y(w,G-3,3)):(K(w,B,w.bl_tree),Y(w,G-11,7));W=D,ot=(G=0)===X?(J=138,3):D===X?(J=6,3):(J=7,4)}}h(H);var C=!1;function y(w,z,L,M){Y(w,(f<<1)+(M?1:0),3),(function(D,W,X,G){at(D),q(D,X),q(D,~X),n.arraySet(D.pending_buf,D.window,W,X,D.pending),D.pending+=X})(w,z,L)}i._tr_init=function(w){C||((function(){var z,L,M,D,W,X=new Array(m+1);for(D=M=0;D<c-1;D++)for(Z[D]=M,z=0;z<1<<R[D];z++)u[M++]=D;for(u[M-1]=D,D=W=0;D<16;D++)for(H[D]=W,z=0;z<1<<U[D];z++)P[W++]=D;for(W>>=7;D<d;D++)for(H[D]=W<<7,z=0;z<1<<U[D]-7;z++)P[256+W++]=D;for(L=0;L<=m;L++)X[L]=0;for(z=0;z<=143;)j[2*z+1]=8,z++,X[8]++;for(;z<=255;)j[2*z+1]=9,z++,X[9]++;for(;z<=279;)j[2*z+1]=7,z++,X[7]++;for(;z<=287;)j[2*z+1]=8,z++,X[8]++;for(_t(j,b+1,X),z=0;z<d;z++)A[2*z+1]=5,A[2*z]=dt(z,5);Q=new V(j,R,k+1,b,m),$=new V(A,U,0,d,m),et=new V(new Array(0),T,0,g,v)})(),C=!0),w.l_desc=new N(w.dyn_ltree,Q),w.d_desc=new N(w.dyn_dtree,$),w.bl_desc=new N(w.bl_tree,et),w.bi_buf=0,w.bi_valid=0,nt(w)},i._tr_stored_block=y,i._tr_flush_block=function(w,z,L,M){var D,W,X=0;0<w.level?(w.strm.data_type===2&&(w.strm.data_type=(function(G){var J,ot=4093624447;for(J=0;J<=31;J++,ot>>>=1)if(1&ot&&G.dyn_ltree[2*J]!==0)return o;if(G.dyn_ltree[18]!==0||G.dyn_ltree[20]!==0||G.dyn_ltree[26]!==0)return a;for(J=32;J<k;J++)if(G.dyn_ltree[2*J]!==0)return a;return o})(w)),bt(w,w.l_desc),bt(w,w.d_desc),X=(function(G){var J;for(l(G,G.dyn_ltree,G.l_desc.max_code),l(G,G.dyn_dtree,G.d_desc.max_code),bt(G,G.bl_desc),J=g-1;3<=J&&G.bl_tree[2*F[J]+1]===0;J--);return G.opt_len+=3*(J+1)+5+5+4,J})(w),D=w.opt_len+3+7>>>3,(W=w.static_len+3+7>>>3)<=D&&(D=W)):D=W=L+5,L+4<=D&&z!==-1?y(w,z,L,M):w.strategy===4||W===D?(Y(w,2+(M?1:0),3),At(w,j,A)):(Y(w,4+(M?1:0),3),(function(G,J,ot,rt){var Et;for(Y(G,J-257,5),Y(G,ot-1,5),Y(G,rt-4,4),Et=0;Et<rt;Et++)Y(G,G.bl_tree[2*F[Et]+1],3);E(G,G.dyn_ltree,J-1),E(G,G.dyn_dtree,ot-1)})(w,w.l_desc.max_code+1,w.d_desc.max_code+1,X+1),At(w,w.dyn_ltree,w.dyn_dtree)),nt(w),M&&at(w)},i._tr_tally=function(w,z,L){return w.pending_buf[w.d_buf+2*w.last_lit]=z>>>8&255,w.pending_buf[w.d_buf+2*w.last_lit+1]=255&z,w.pending_buf[w.l_buf+w.last_lit]=255&L,w.last_lit++,z===0?w.dyn_ltree[2*L]++:(w.matches++,z--,w.dyn_ltree[2*(u[L]+k+1)]++,w.dyn_dtree[2*O(z)]++),w.last_lit===w.lit_bufsize-1},i._tr_align=function(w){Y(w,2,3),K(w,x,j),(function(z){z.bi_valid===16?(q(z,z.bi_buf),z.bi_buf=0,z.bi_valid=0):8<=z.bi_valid&&(z.pending_buf[z.pending++]=255&z.bi_buf,z.bi_buf>>=8,z.bi_valid-=8)})(w)}},{"../utils/common":41}],53:[function(e,s,i){s.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],54:[function(e,s,i){(function(n){(function(o,a){if(!o.setImmediate){var h,f,c,k,b=1,d={},g=!1,_=o.document,m=Object.getPrototypeOf&&Object.getPrototypeOf(o);m=m&&m.setTimeout?m:o,h={}.toString.call(o.process)==="[object process]"?function(S){process.nextTick(function(){v(S)})}:(function(){if(o.postMessage&&!o.importScripts){var S=!0,I=o.onmessage;return o.onmessage=function(){S=!1},o.postMessage("","*"),o.onmessage=I,S}})()?(k="setImmediate$"+Math.random()+"$",o.addEventListener?o.addEventListener("message",x,!1):o.attachEvent("onmessage",x),function(S){o.postMessage(k+S,"*")}):o.MessageChannel?((c=new MessageChannel).port1.onmessage=function(S){v(S.data)},function(S){c.port2.postMessage(S)}):_&&"onreadystatechange"in _.createElement("script")?(f=_.documentElement,function(S){var I=_.createElement("script");I.onreadystatechange=function(){v(S),I.onreadystatechange=null,f.removeChild(I),I=null},f.appendChild(I)}):function(S){setTimeout(v,0,S)},m.setImmediate=function(S){typeof S!="function"&&(S=new Function(""+S));for(var I=new Array(arguments.length-1),B=0;B<I.length;B++)I[B]=arguments[B+1];var R={callback:S,args:I};return d[b]=R,h(b),b++},m.clearImmediate=p}function p(S){delete d[S]}function v(S){if(g)setTimeout(v,0,S);else{var I=d[S];if(I){g=!0;try{(function(B){var R=B.callback,U=B.args;switch(U.length){case 0:R();break;case 1:R(U[0]);break;case 2:R(U[0],U[1]);break;case 3:R(U[0],U[1],U[2]);break;default:R.apply(a,U)}})(I)}finally{p(S),g=!1}}}}function x(S){S.source===o&&typeof S.data=="string"&&S.data.indexOf(k)===0&&v(+S.data.slice(k.length))}})(typeof self>"u"?n===void 0?this:n:self)}).call(this,typeof je<"u"?je:typeof self<"u"?self:typeof window<"u"?window:{})},{}]},{},[10])(10)})})(In)),In.exports}var Ks=Ws(),Vr=Hs(Ks);const It=(t,r)=>postMessage({type:"progress",percent:t,message:r}),tt=t=>Array.isArray(t)?t:[],Ae=t=>t&&typeof t=="object"&&!Array.isArray(t)?t:{},ht=(t,r)=>`${t}_${String(r??crypto.randomUUID()).replace(/[^\w:-]/g,"_")}`,gt=t=>{if(typeof t=="number")return new Date(t<1e12?t*1e3:t).toISOString();const r=new Date(t??Date.now());return Number.isNaN(r.getTime())?new Date().toISOString():r.toISOString()},Gs=t=>typeof t=="string"?t:JSON.stringify(t),We=t=>({type:"kv",records:t.map(([r,e])=>({key:r,value:Gs(e)}))}),zt=(t,r,e,s)=>({name:t,keyPath:r,autoIncrement:!1,indexes:e,records:s.map(i=>({value:i}))}),Ee=(t,r)=>({type:"indexeddb",dbName:t,stores:r}),se=(t,r)=>({moduleId:t,sources:r});function Qr(t,r){return tt(t.globalSettings).find(e=>e?.key===r)?.value}
function Ys(t) {
  return new Map(
    tt(t.imageStore).map((r) => [
      String(r.id),
      typeof r.data == "string" ? r.data : r.data?.dataUrl || r.data?.url || "",
    ]),
  );
}
function Ie(t, r) {
  if (!t) return null;
  if (typeof t == "string" && (t.startsWith("data:") || t.startsWith("http")))
    return t;
  const e =
    typeof t == "string" || typeof t == "number"
      ? t
      : t.id || t.ref || t.imageRef;
  return (e && r.get(String(e))) || null;
}
function Xs(t, r) {
  return t
    ? [
        {
          id: "identity-1",
          name: String(t.name || t.id || "我"),
          avatarUrl: Ie(t.avatarRef || t.avatar, r) || void 0,
          bio: String(t.intro || t.signature || ""),
          gender: String(t.gender || "保密"),
          age: "",
          occupation: "",
          customSettings: String(t.intro || ""),
        },
      ]
    : [];
}
function Ke(t, r) {
  let e = String(t ?? "")
    .replace(/<think[^>]*>[\s\S]*?<\/think>/gi, "")
    .replace(/<reasoning[^>]*>[\s\S]*?<\/reasoning>/gi, "");
  return (
    r &&
      (e = e
        .replace(/<(status|状态栏|statusbar|state)[^>]*>[\s\S]*?<\/\1>/gi, "")
        .replace(/```(?:html|css|javascript)[\s\S]*?```/gi, "")
        .replace(
          /\[(?:状态栏|好感度|衣着|地点|时间|情绪|控制指令)[^\]]*\][\s\S]*?\[\/(?:状态栏|好感度|衣着|地点|时间|情绪|控制指令)\]/gi,
          "",
        )),
    e.trim()
  );
}
function qs(t, r) {
  const e = Ae(Qr(t, "apiSettings")),
    s = tt(Qr(t, "apiPresets"))[0],
    i = Ae(s?.mainApi),
    n = i.apiUrl || e.mainApiUrl || "",
    o = r === "blank" ? "" : i.apiKey || e.mainApiKey || "",
    a = i.model || e.mainApiModel || "",
    h = String(e.apiType || "Custom").toLowerCase(),
    f =
      h.includes("anthropic") || e.forceAnthropicFormat
        ? "Anthropic"
        : h.includes("google") || h.includes("gemini")
          ? "Google"
          : h.includes("openai")
            ? "OpenAI"
            : "Custom";
  return {
    config: {
      id: "migrated-main-api",
      name: s?.name || "糯叽机迁移预设",
      provider: f,
      apiKey: o,
      baseUrl: n,
      defaultModel: a,
      temperature: Number.isFinite(Number(i.temperature ?? e.temperature))
        ? Number(i.temperature ?? e.temperature)
        : 1,
      streamingMode: e.streamingMode ?? !0,
      enableNativeTools: !0,
      enableImageRecognition: !1,
      enableImageGeneration: !1,
      preventEmptyGenerateRambling: !0,
    },
    meta: {
      temperature: Number.isFinite(Number(i.temperature ?? e.temperature))
        ? Number(i.temperature ?? e.temperature)
        : 1,
      streamingMode: e.streamingMode ?? !0,
      sourceApiType: e.apiType || "Custom",
    },
  };
}
function Js(t, r) {
  return tt(t.characters).map((e, s) => ({
    id: String(e.id || ht("char", s)),
    name: String(e.name || `角色${s + 1}`),
    avatar: Ie(e.imageRef || e.avatar, r),
    persona: [
      e.description,
      e.role,
      e.personality,
      e.gender && `性别：${e.gender}`,
      e.birthday && `生日：${e.birthday}`,
      e.nationality && `国籍：${e.nationality}`,
    ].filter(Boolean).join(`
`),
    tags: tt(e.aliases),
    createdAt: gt(e.createdAt),
    updatedAt: gt(e.updatedAt || e.createdAt),
  }));
}
function Vs(t) {
  const r = Date.now();
  return tt(t.worldBooks).map((e, s) => ({
    id: String(e.id || ht("worldbook", s)),
    name: String(e.title || e.name || `世界书${s + 1}`),
    description: String(e.description || ""),
    createdAt: r,
    updatedAt: r,
    entries: tt(e.entries).map((i, n) => ({
      uid: String(i.uid || ht("wb_entry", `${s}_${n}`)),
      key: typeof i.keys === "string" ? i.keys : tt(i.keys).join(","),
      content: String(i.content || ""),
      comment: String(i.name || ""),
      use_regex: i.type === "regex",
      disable: i.enabled === !1,
      constant: i.constant === !0,
      position: "before_an",
      probability: 100,
      useProbability: !1,
      insertion_order: Number(i.priority || n),
    })),
  }));
}
function Qs(t, r, e) {
  const s = new Set(r.map((c) => c.id)),
    i = tt(t.groupChats)[0],
    n = tt(i?.groups),
    o = new Set(n.map((c) => String(c.id))),
    a = r.map((c) => ({
      id: `contact_${c.id}`,
      characterId: c.id,
      addedAt: c.createdAt,
    })),
    h = r.map((c) => ({
      id: `session_${c.id}`,
      contactId: c.id,
      unreadCount: 0,
      updatedAt: c.updatedAt,
      isPinned: !1,
    }));
  for (const c of n)
    h.push({
      id: `session_group_${c.id}`,
      contactId: `group_${c.id}`,
      unreadCount: 0,
      updatedAt: gt(c.updatedAt || c.createdAt),
      isPinned: !1,
      isGroup: !0,
      groupName: c.name || "群聊",
      participantIds: tt(c.members).map(String),
      groupOwnerId: String(c.groupRoles?.owner || "self"),
      groupAdminIds: tt(c.groupRoles?.admins).map(String),
      groupMutes: Ae(c.mutedMembers),
    });
  const f = tt(t.messages).map((c, k) => {
    const b = String(c.characterId || ""),
      d = o.has(b) || !s.has(b),
      g =
        c.sender === "me"
          ? "user"
          : c.sender === "system"
            ? "system"
            : "assistant",
      _ = gt(c.timestamp || c.time),
      m = {
        id: String(c.id || c._id || ht("msg", k)),
        sessionId: d ? `session_group_${b}` : `session_${b}`,
        role: g,
        content: String(c.text || c.content || c.voiceText || c.imageSummary || ""),
        status: "sent",
        createdAt: _,
        order: k,
      };
    d &&
      g === "assistant" &&
      (m.senderCharacterId = String(
        c.senderCharacterId || (s.has(String(c.sender)) ? c.sender : "") || "",
      )),
      c.replyTo &&
        ((m.mediaType = "quote"),
        (m.mediaData = {
          quoteMessageId: String(c.replyTo.id || c.replyTo.messageId || ""),
          quotePreview: String(c.replyTo.text || c.replyTo.content || ""),
        }));
    const p = Ie(c.imageRef || c.mediaRef || c.stickerRef, e) || Ie(c.imageUrl || c.stickerUrl, e);
    return p && ((m.mediaType = "image"), (m.mediaUrl = p)), m;
  });
  for (const c of h) {
    const k = f.filter((d) => d.sessionId === c.id),
      b = k[k.length - 1];
    b &&
      ((c.updatedAt = b.createdAt),
      (c.lastMessageId = b.id),
      (c.lastMessagePreview = b.content.slice(0, 80)));
  }
  return { contacts: a, sessions: h, messages: f };
}
function ti(t, r, e) {
  const s = tt(t.forumData).find((o) => String(o.key).startsWith("posts_")),
    n = tt(s?.value).map((o, a) => {
      const h = Ae(o.author),
        f = String(o.id || ht("forum", a)),
        k = tt(o.interactions)
          .filter((d) => d?.content)
          .map((d, g) => ({
            id: ht("xhs_comment", `${f}_${g}`),
            noteId: f,
            authorType: d.isUserPost
              ? "user"
              : d.rosterId
                ? "character"
                : "npc",
            authorId: String(
              d.rosterId || (d.isUserPost ? "user" : ht("npc", d.author || g)),
            ),
            authorName: String(d.isAnon ? "匿名用户" : d.author || "论坛用户"),
            text: String(d.content),
            replyTo: d.replyTo ? String(d.replyTo) : void 0,
            likeCount: 0,
            dislikeCount: 0,
            liked: !1,
            disliked: !1,
            createdAt: gt(d.timestamp || o.timestamp),
          })),
        b = Ie(tt(o.images)[0] || o.image, e);
      return {
        id: f,
        type: "post",
        feedScope: "discover",
        source: h.rosterId ? "character" : "npc",
        authorId: String(h.rosterId || ht("npc", h.name || a)),
        authorName: String(o.isAnon ? "匿名用户" : h.name || "论坛用户"),
        title: String(o.title || "论坛迁移帖").slice(0, 80),
        body: String(o.content || "").slice(0, 3e3),
        coverIcon: "✎",
        tone: "ivory",
        tags: [o.boardName || "论坛迁移"].filter(Boolean).slice(0, 6),
        likeCount: Number(o.likes || 0),
        saveCount: 0,
        commentCount: k.length,
        liked: !1,
        saved: !1,
        recentLikeNames: [],
        recentSaveNames: [],
        comments: k,
        imageDescription: b ? "原帖包含图片（已随源备份保留）" : void 0,
        createdAt: gt(o.timestamp),
        updatedAt: gt(o.timestamp),
      };
    });
  return {
    profile: {
      nickname: r?.name || "我",
      handle: r?.uid || "migrated",
      ipLocation: r?.ip || "未知",
      signature: r?.signature || "",
      gender: r?.gender || "",
      followingCount: Number(r?.following || 0),
      followerCount: Number(r?.followers || 0),
      likedAndSavedCount: 0,
    },
    settings: {
      bilingualTranslationEnabled: !1,
      collapseBilingualTranslation: !0,
      bilingualTranslationPrompt: "",
      npcIdentityGuardPrompt: "",
      npcFeedPrompt: "",
      npcUserPostReactionPrompt: "",
      npcCommentReplyPrompt: "",
      npcMoreCommentsPrompt: "",
      npcDmReplyPrompt: "",
      participantCharacterIds: [],
      sendToCharacterProbability: 0.5,
    },
    notes: n,
    feedHiddenNoteIds: [],
    notifications: [],
    userInteractions: {
      likedNoteIds: [],
      savedNoteIds: [],
      commentedNoteIds: [],
    },
    socialGraph: {
      accounts: [],
      followingAccountIds: [],
      followerAccountIds: [],
    },
    updatedAt: new Date().toISOString(),
  };
}
function to(t, r) {
  const e = [];
  return {
    posts: tt(t.userPosts).map((i, n) => {
      const o = String(i.id || i._id || ht("moment", n));
      tt(i.comments).forEach((h, f) =>
        e.push({
          id: String(h.id || ht("moment_comment", `${o}_${f}`)),
          postId: o,
          authorType:
            String(h.userId) === String(i.userId) ? "user" : "character",
          authorId: String(h.userId || "user"),
          authorName: h.name || void 0,
          content: String(h.content || ""),
          replyToCommentId: h.replyTo ? String(h.replyTo) : void 0,
          createdAt: gt(h.timestamp || i.timestamp),
        }),
      );
      const a = Ie(tt(i.imageRefs)[0] || tt(i.images)[0], r);
      return {
        id: o,
        authorType: i.isCharacterPost ? "character" : "user",
        authorId: String(
          i.charUserId || (i.isCharacterPost ? i.userId : "user"),
        ),
        content: String(i.note || ""),
        photoUrl: a || void 0,
        photoDescription: i.imagePrompt || void 0,
        visibility: tt(i.allowedUsers).map(String),
        location: i.location || void 0,
        likes: tt(i.likes).map((h) => ({
          authorType:
            String(h.userId) === String(i.userId) ? "user" : "character",
          authorId: String(h.userId || "user"),
          authorName: h.name || void 0,
          createdAt: gt(h.timestamp || i.timestamp),
        })),
        createdAt: gt(i.timestamp),
      };
    }),
    comments: e,
  };
}
function eo(t, r, e, s) {
  const i = tt(t.tmSessions),
    n = tt(t.tmStories),
    o = [],
    a = [],
    h = [],
    f = new Map();
  for (const c of i) {
    const k = c.id ?? c._id,
      b = n
        .filter((_) => String(_.sessionId) === String(k))
        .sort((_, m) => new Date(_.timestamp) - new Date(m.timestamp));
    if (!b.length) continue;
    const d = String(c.characterId || ""),
      g = `session_${d}`;
    if (e === "story" || e === "both") {
      const _ = ht("story_session", k);
      o.push({
        id: _,
        characterId: d,
        title: c.name || "迁移剧情",
        updatedAt: gt(c.lastActiveAt || c.createdAt),
        lastMessageId: b.at(-1)?.id ? ht("story_msg", b.at(-1).id) : void 0,
        lastMessagePreview: Ke(b.at(-1)?.content, s).slice(0, 80),
      }),
        b.forEach((m, p) =>
          a.push({
            id: ht("story_msg", m.id || m._id || `${k}_${p}`),
            sessionId: _,
            role:
              m.role === "user"
                ? "user"
                : m.role === "system"
                  ? "system"
                  : "assistant",
            rawContent: Ke(m.content, s),
            createdAt: gt(m.timestamp),
          }),
        );
    }
    if (e === "offline" || e === "both") {
      const _ = [
        {
          id: ht("offline_scene", k),
          sessionId: g,
          userContent: "",
          assistantContent: `──── 剧情分隔 ────
【${String(c.name || "未命名剧情")}】`,
          summary: "",
          summaryTag: "summary",
          createdAt: gt(c.createdAt || b[0]?.timestamp),
        },
      ];
      let m = null;
      for (const v of b) {
        const x = Ke(v.content, s);
        x &&
          (v.role === "user"
            ? (m && _.push(m),
              (m = {
                id: ht("offline", v.id ?? v._id ?? k+"_"+_.length),
                sessionId: g,
                userContent: x,
                assistantContent: "",
                summary: "",
                summaryTag: "summary",
                createdAt: gt(v.timestamp),
              }))
            : (m ||
                (m = {
                  id: ht("offline", v.id ?? v._id ?? k+"_"+_.length),
                  sessionId: g,
                  userContent: "",
                  assistantContent: "",
                  summary: "",
                  summaryTag: "summary",
                  createdAt: gt(v.timestamp),
                }),
              (m.assistantContent +=
                (m.assistantContent
                  ? `

`
                  : "") + x),
              _.push(m),
              (m = null)));
      }
      m && _.push(m);
      const p = f.get(g) || [];
      p.push(..._), f.set(g, p);
    }
  }
  for (const [c, k] of f)
    k.sort((b, d) => b.createdAt.localeCompare(d.createdAt)),
      h.push(
        [`ai_phone_chat_offline_turns:${c}`, k],
        [`chat-offline-mode:${c}`, "1"],
      );
  return { storySessions: o, storyMessages: a, offlineKv: h };
}
function no(t) {
  const r = [];
  return (
    tt(t.memory).forEach((e, s) => {
      e.episodeSummary &&
        r.push({
          id: ht("memory", `episode_${s}`),
          characterId: String(e.characterId),
          sourceApp: "chat",
          type: "long_term",
          content: String(e.episodeSummary),
          importance: 0.7,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }),
        tt(e.userFacts).forEach((i, n) =>
          r.push({
            id: ht("memory", `fact_${s}_${n}`),
            characterId: String(e.characterId),
            sourceApp: "chat",
            type: "core",
            content: typeof i == "string" ? i : JSON.stringify(i),
            importance: 0.9,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        );
    }),
    tt(t.summaryEntries).forEach((e, s) =>
      r.push({
        id: ht("memory", e.id || `summary_${s}`),
        characterId: String(e.characterId || ""),
        sourceApp: e.source === "forum" ? "xiaohongshu" : "story",
        type: "long_term",
        content: String(e.summary || e.content || ""),
        importance: Math.max(0, Math.min(1, Number(e.importance ?? 0.6))),
        createdAt: gt(e.date),
        updatedAt: gt(e.date),
        metadata: { source: e.source, topics: e.topics, emotion: e.emotion },
      }),
    ),
    r.filter((e) => e.content)
  );
}
const EPHONE_CONTROL_TYPES = new Set(["thought_chain_block", "summary"]);
const EPHONE_IMAGE_TYPES = new Set(["ai_image", "naiimag", "googleimag", "user_photo"]);

const ephoneArray = value => Array.isArray(value) ? value : [];
const ephoneObject = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const ephoneText = value => typeof value === "string" ? value : value == null ? "" : String(value);

function ephoneSafeId(prefix, value, index = 0) {
  const clean = ephoneText(value || index).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 110);
  return `${prefix}_${clean || index}`;
}

function ephoneIso(value, fallback = Date.now()) {
  let timestamp = typeof value === "number" ? value : new Date(value || fallback).getTime();
  if (Number.isFinite(timestamp) && timestamp > 0 && timestamp < 1e12) timestamp *= 1000;
  if (!Number.isFinite(timestamp) || timestamp <= 0) timestamp = fallback;
  return new Date(timestamp).toISOString();
}

function ephoneTime(value, fallback = Date.now()) {
  return new Date(ephoneIso(value, fallback)).getTime();
}

function ephoneFirst(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value !== undefined && value !== null && typeof value !== "string") return value;
  }
  return "";
}

function ephoneNameKey(value) {
  return ephoneText(value).trim().replace(/\s+/g, "").toLocaleLowerCase();
}

function ephoneJsonText(value) {
  if (typeof value === "string") return value;
  if (value === undefined || value === null) return "";
  try { return JSON.stringify(value); } catch { return String(value); }
}

function ephoneMessagePayload(message, stripStatus) {
  const type = ephoneText(message.type).toLowerCase();
  if (stripStatus && (EPHONE_CONTROL_TYPES.has(type) || message.isHidden === true)) return null;

  const rawContent = message.content;
  let content = typeof rawContent === "string" ? rawContent : ephoneJsonText(rawContent);
  const imageCandidate = ephoneFirst(message.imageUrl, EPHONE_IMAGE_TYPES.has(type) ? rawContent : "");
  const data = {};

  if ((EPHONE_IMAGE_TYPES.has(type) || message.imageUrl) && typeof imageCandidate === "string") {
    data.mediaType = "image";
    data.mediaUrl = imageCandidate;
    data.mediaData = { label: ephoneText(ephoneFirst(message.description, message.meaning, message.prompt, "图片")) };
    content = ephoneText(ephoneFirst(message.description, message.meaning, "[图片]"));
  } else if (type === "sticker") {
    data.mediaType = "sticker";
    data.mediaData = {
      stickerUrl: typeof rawContent === "string" ? rawContent : ephoneText(message.imageUrl),
      label: ephoneText(ephoneFirst(message.meaning, message.description, message.name, "表情")),
    };
    content = ephoneText(ephoneFirst(message.meaning, message.description, "[表情]"));
  } else if (type === "voice_message") {
    data.mediaType = "audio";
    content = ephoneText(ephoneFirst(content, message.meaning, "[语音消息]"));
  } else if (type === "quote_reply") {
    data.mediaType = "quote";
    data.mediaData = { quotePreview: ephoneText(message.quote) };
  } else if (type === "pat_message") {
    data.mediaType = "poke";
    data.mediaData = {
      pokeSender: ephoneText(message.senderName),
      pokeTarget: ephoneText(message.recipientName),
    };
  } else if (type === "red_packet") {
    data.mediaType = "red_packet";
    data.mediaData = { amount: Number(message.amount) || 0, label: ephoneText(message.note) };
  } else if (type === "transfer") {
    data.mediaType = "transfer";
    data.mediaData = { amount: Number(message.amount) || 0, label: ephoneText(message.note) };
  }

  if (!content.trim()) {
    content = ephoneText(ephoneFirst(
      message.description,
      message.meaning,
      message.note,
      message.reason,
      message.title,
      message.name,
      message.payload ? ephoneJsonText(message.payload) : "",
      type ? `[${type}]` : "",
    ));
  }
  if (!content.trim() && !data.mediaType) return null;
  return { content, ...data };
}

function ephoneDataUrlBytes(dataUrl) {
  const match = /^data:([^;,]*);base64,(.*)$/is.exec(dataUrl);
  if (!match) return null;
  const base64 = match[2].replace(/\s/g, "");
  const byteLength = Math.max(0, Math.floor(base64.length * 3 / 4) - (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0));
  const bytes = new Uint8Array(byteLength);
  const chunkChars = 256 * 1024;
  let offset = 0;
  for (let index = 0; index < base64.length; index += chunkChars) {
    const chunk = atob(base64.slice(index, index + chunkChars));
    for (let j = 0; j < chunk.length && offset < bytes.length; j += 1) bytes[offset++] = chunk.charCodeAt(j);
  }
  return { mimeType: match[1] || "application/octet-stream", bytes };
}

async function ephonePortableMedia(value, zip, cache) {
  if (typeof value !== "string" || value.length < 2048 || !value.startsWith("data:")) return value || null;
  if (cache.has(value)) return cache.get(value);
  const decoded = ephoneDataUrlBytes(value);
  if (!decoded) return value;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", decoded.bytes));
  const ref = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
  zip.file(`media/${ref}.bin`, decoded.bytes, { compression: "STORE" });
  const marker = {
    __aiPhoneMediaRef: true,
    mimeType: decoded.mimeType,
    ref,
    encoding: "dataurl",
  };
  cache.set(value, marker);
  return marker;
}

function ephoneParseWorldBookEntries(book) {
  let entries = book?.content;
  if (typeof entries === "string") {
    try { entries = JSON.parse(entries); } catch { entries = [{ content: entries }]; }
  }
  if (!Array.isArray(entries)) entries = entries && typeof entries === "object" ? Object.values(entries) : [];
  return entries;
}

function ephoneModuleRecords(module) {
  return module.sources.reduce((total, source) => {
    if (source.type === "indexeddb") return total + source.stores.reduce((sum, store) => sum + store.records.length, 0);
    return total + ephoneArray(source.records).length;
  }, 0);
}

async function ephoneToFloat(parsed, options) {
  const root = parsed?.data && typeof parsed.data === "object" ? parsed.data : parsed;
  parsed = null;
  const knownTables = ["chats", "worldBooks", "apiConfig", "qzoneSettings", "qzonePosts", "npcs"];
  if (!root || typeof root !== "object" || !knownTables.some(key => Array.isArray(root[key]))) {
    throw new Error("不是受支持的 ePhone / 兔K机 / 330 Legacy 备份");
  }

  const chats = ephoneArray(root.chats);
  const privateChats = chats.filter(chat => chat && chat.isGroup !== true);
  const groupChats = chats.filter(chat => chat && chat.isGroup === true);
  const now = Date.now();
  const characters = [];
  const rawCharacterIds = new Map();
  const namesToCharacterIds = new Map();

  const registerName = (name, id) => {
    const key = ephoneNameKey(name);
    if (key && !namesToCharacterIds.has(key)) namesToCharacterIds.set(key, id);
  };

  const addCharacter = async ({ rawId, name, persona, avatar, createdAt, sourceTag = "ePhone" }) => {
    const rawKey = ephoneText(rawId);
    if (rawKey && rawCharacterIds.has(rawKey)) {
      const existingId = rawCharacterIds.get(rawKey);
      registerName(name, existingId);
      return existingId;
    }
    const id = ephoneSafeId("ephone_char", rawKey || name, characters.length + 1);
    const uniqueId = characters.some(item => item.id === id) ? `${id}_${characters.length + 1}` : id;
    characters.push({
      id: uniqueId,
      name: ephoneText(name || `角色${characters.length + 1}`),
      avatar: await Promise.resolve(avatar),
      persona: ephoneText(persona),
      tags: [sourceTag],
      createdAt: ephoneIso(createdAt, now),
      updatedAt: ephoneIso(now),
    });
    if (rawKey) rawCharacterIds.set(rawKey, uniqueId);
    registerName(name, uniqueId);
    return uniqueId;
  };

  It(24, "正在还原角色卡与群成员…");
  for (let index = 0; index < privateChats.length; index += 1) {
    const chat = privateChats[index];
    const settings = ephoneObject(chat.settings);
    const firstTimestamp = ephoneArray(chat.history)[0]?.timestamp || root.timestamp || now;
    await addCharacter({
      rawId: chat.id,
      name: ephoneFirst(chat.name, chat.realName, chat.originalName, `角色${index + 1}`),
      persona: ephoneFirst(settings.aiPersona, settings["ai-persona"], chat.persona),
      avatar: ephoneFirst(settings.aiAvatar, settings["ai-avatar"], chat.avatar),
      createdAt: firstTimestamp,
    });
    registerName(chat.realName, rawCharacterIds.get(ephoneText(chat.id)));
    registerName(chat.originalName, rawCharacterIds.get(ephoneText(chat.id)));
  }

  for (const group of groupChats) {
    for (const member of ephoneArray(group.members)) {
      const id = await addCharacter({
        rawId: member.id,
        name: ephoneFirst(member.groupNickname, member.originalName, member.name, "群成员"),
        persona: member.persona,
        avatar: member.avatar,
        createdAt: ephoneArray(group.history)[0]?.timestamp || now,
        sourceTag: "ePhone群成员",
      });
      registerName(member.groupNickname, id);
      registerName(member.originalName, id);
    }
  }

  const extraNpcRecords = [
    ...ephoneArray(root.npcs),
    ...privateChats.flatMap(chat => ephoneArray(chat.npcLibrary)),
  ];
  for (const npc of extraNpcRecords) {
    await addCharacter({
      rawId: npc.id,
      name: ephoneFirst(npc.name, "NPC"),
      persona: npc.persona,
      avatar: npc.avatar,
      createdAt: now,
      sourceTag: "ePhone NPC",
    });
  }

  const qzoneProfile = ephoneArray(root.qzoneSettings)[0] || {};
  const personaProfile = ephoneArray(root.personaPresets)[0] || {};
  const userIdentityId = "ephone_user_identity";
  const userIdentities = [{
    id: userIdentityId,
    name: ephoneText(ephoneFirst(qzoneProfile.nickname, root.userName, "我")),
    avatarUrl: await Promise.resolve(ephoneFirst(qzoneProfile.avatar, personaProfile.avatar)),
    bio: "",
    gender: "",
    age: "",
    occupation: "",
    customSettings: ephoneText(personaProfile.persona),
  }];

  It(36, "正在转换私聊与群聊消息…");
  const contacts = [];
  const sessions = [];
  const messages = [];
  let skippedControlMessages = 0;

  const addMessage = async (message, sessionId, order, groupNameMap) => {
    const payload = ephoneMessagePayload(ephoneObject(message), options.stripStatus !== false);
    if (!payload) { skippedControlMessages += 1; return; }
    if (payload.mediaData?.stickerUrl) {
      payload.mediaUrl = payload.mediaData.stickerUrl;
    }
    const role = message.role === "user" ? "user" : message.role === "system" ? "system" : "assistant";
    const record = {
      id: ephoneSafeId("ephone_msg", `${sessionId}_${message.id || order}`, order),
      sessionId,
      role,
      content: payload.content,
      status: "read",
      createdAt: ephoneIso(message.timestamp, now + order),
      order,
      ...Object.fromEntries(Object.entries(payload).filter(([key]) => key !== "content")),
    };
    if (role === "assistant" && groupNameMap) {
      const senderId = groupNameMap.get(ephoneNameKey(message.senderName)) || namesToCharacterIds.get(ephoneNameKey(message.senderName));
      if (senderId) record.senderCharacterId = senderId;
      if (message.senderName) record.senderName = ephoneText(message.senderName);
    }
    messages.push(record);
  };

  for (const chat of privateChats) {
    const characterId = rawCharacterIds.get(ephoneText(chat.id));
    if (!characterId) continue;
    const history = ephoneArray(chat.history).slice().sort((a, b) => ephoneTime(a?.timestamp) - ephoneTime(b?.timestamp));
    const sessionId = ephoneSafeId("ephone_session", chat.id, sessions.length + 1);
    contacts.push({ id: characterId, characterId, nickname: ephoneText(chat.name), addedAt: ephoneIso(history[0]?.timestamp, now) });
    const startIndex = messages.length;
    for (let index = 0; index < history.length; index += 1) await addMessage(history[index], sessionId, index);
    const sessionMessages = messages.slice(startIndex);
    sessions.push({
      id: sessionId,
      contactId: characterId,
      unreadCount: Number(chat.unreadCount) || 0,
      updatedAt: ephoneIso(history.at(-1)?.timestamp, now),
      isPinned: chat.isPinned === true,
      alias: ephoneText(chat.name),
      isGroup: false,
      bilingualTranslationEnabled: true,
      collapseBilingualTranslation: true,
      ...(sessionMessages.length ? {
        lastMessageId: sessionMessages.at(-1).id,
        lastMessagePreview: sessionMessages.at(-1).content.slice(0, 80),
      } : {}),
    });
  }

  for (const group of groupChats) {
    const history = ephoneArray(group.history).slice().sort((a, b) => ephoneTime(a?.timestamp) - ephoneTime(b?.timestamp));
    const sessionId = ephoneSafeId("ephone_group", group.id, sessions.length + 1);
    const groupNameMap = new Map();
    const participantIds = [];
    for (const member of ephoneArray(group.members)) {
      let characterId = rawCharacterIds.get(ephoneText(member.id));
      if (!characterId) characterId = namesToCharacterIds.get(ephoneNameKey(ephoneFirst(member.groupNickname, member.originalName, member.name)));
      if (!characterId) continue;
      if (!participantIds.includes(characterId)) participantIds.push(characterId);
      registerName(member.groupNickname, characterId);
      registerName(member.originalName, characterId);
      groupNameMap.set(ephoneNameKey(member.groupNickname), characterId);
      groupNameMap.set(ephoneNameKey(member.originalName), characterId);
    }
    const startIndex = messages.length;
    for (let index = 0; index < history.length; index += 1) await addMessage(history[index], sessionId, index, groupNameMap);
    const sessionMessages = messages.slice(startIndex);
    const ownerId = rawCharacterIds.get(ephoneText(group.ownerId)) || "self";
    sessions.push({
      id: sessionId,
      contactId: ephoneSafeId("ephone_group_contact", group.id, sessions.length + 1),
      unreadCount: Number(group.unreadCount) || 0,
      updatedAt: ephoneIso(history.at(-1)?.timestamp, now),
      isPinned: group.isPinned === true,
      isGroup: true,
      groupName: ephoneText(group.name || "群聊"),
      participantIds,
      groupOwnerId: ownerId,
      isSpectator: false,
      bilingualTranslationEnabled: true,
      collapseBilingualTranslation: true,
      ...(sessionMessages.length ? {
        lastMessageId: sessionMessages.at(-1).id,
        lastMessagePreview: sessionMessages.at(-1).content.slice(0, 80),
      } : {}),
    });
  }

  It(56, "正在转换世界书、空间动态和 API 设置…");
  const worldBookIdMap = new Map();
  const worldBooks = ephoneArray(root.worldBooks).map((book, bookIndex) => {
    const id = ephoneSafeId("ephone_worldbook", book.id || book.name, bookIndex + 1);
    worldBookIdMap.set(ephoneText(book.id), id);
    const entries = ephoneParseWorldBookEntries(book).map((entry, entryIndex) => {
      const keys = Array.isArray(entry.keys) ? entry.keys.join(",") : ephoneText(ephoneFirst(entry.key, entry.keys));
      return {
        uid: ephoneSafeId("ephone_wbe", `${book.id || bookIndex}_${entry.id || entryIndex}`, entryIndex + 1),
        key: keys,
        content: ephoneText(entry.content),
        comment: ephoneText(ephoneFirst(entry.comment, entry.name, `条目 ${entryIndex + 1}`)),
        use_regex: entry.use_regex === true,
        disable: entry.enabled === false || entry.disable === true,
        constant: entry.constant === true,
        position: entry.position ?? "before_char",
        depth: Number(entry.depth) || 4,
        probability: Number.isFinite(Number(entry.probability)) ? Number(entry.probability) : 100,
        useProbability: entry.useProbability === true,
        insertion_order: Number(entry.insertion_order ?? entryIndex),
      };
    }).filter(entry => entry.content || entry.key);
    return {
      id,
      name: ephoneText(book.name || `世界书 ${bookIndex + 1}`),
      description: "从 ePhone / 兔K机 / 330 互通备份导入",
      createdAt: now + bookIndex,
      updatedAt: now + bookIndex,
      entries,
    };
  });

  const apiBase = ephoneArray(root.apiConfig)[0] || {};
  const apiCandidates = [
    { ...apiBase, name: apiBase.name || "ePhone 当前配置" },
    ...ephoneArray(root.apiPresets),
  ].filter(item => item && (item.proxyUrl || item.apiKey || item.name));
  const globalSettings = ephoneArray(root.globalSettings)[0] || {};
  const apiConfigs = [];
  const apiSeen = new Set();
  for (let index = 0; index < apiCandidates.length; index += 1) {
    const item = apiCandidates[index];
    const signature = `${item.proxyUrl || ""}\u0000${item.apiKey || ""}\u0000${item.name || ""}`;
    if (apiSeen.has(signature)) continue;
    apiSeen.add(signature);
    apiConfigs.push({
      id: ephoneSafeId("ephone_api", item.id || index, index + 1),
      name: ephoneText(item.name || `ePhone API ${index + 1}`),
      provider: "Custom",
      apiKey: options.keyMode === "blank" ? "" : ephoneText(item.apiKey),
      baseUrl: ephoneText(item.proxyUrl),
      defaultModel: ephoneText(item.model),
      enableNativeTools: false,
      enableImageRecognition: false,
      enableImageGeneration: false,
      temperature: Number(globalSettings.apiTemperature ?? 1),
      top_p: Number(globalSettings.apiTopP ?? 1),
      presence_penalty: Number(globalSettings.apiPresencePenalty ?? 0),
      frequency_penalty: Number(globalSettings.apiFrequencyPenalty ?? 0),
      openai_max_tokens: Number(globalSettings.apiMaxTokens ?? 0),
      streamingMode: globalSettings.enableApiStream !== false,
    });
  }

  const characterBindings = privateChats.map(chat => {
    const settings = ephoneObject(chat.settings);
    const linkedIds = ephoneArray(settings.linkedWorldBookIds).map(id => worldBookIdMap.get(ephoneText(id))).filter(Boolean);
    return {
      characterId: rawCharacterIds.get(ephoneText(chat.id)),
      defaults: {
        ...(apiConfigs[0] ? { apiConfigId: apiConfigs[0].id } : {}),
        userIdentityId,
        ...(linkedIds.length ? { worldBookIds: linkedIds } : {}),
      },
      appOverrides: {},
    };
  }).filter(binding => binding.characterId);
  const bindingConfig = {
    globalDefaults: {
      ...(apiConfigs[0] ? { apiConfigId: apiConfigs[0].id } : {}),
      userIdentityId,
    },
    appDefaults: {},
    characterBindings,
  };

  const posts = [];
  const comments = [];
  for (let postIndex = 0; postIndex < ephoneArray(root.qzonePosts).length; postIndex += 1) {
    const post = root.qzonePosts[postIndex];
    const postId = ephoneSafeId("ephone_moment", post.id, postIndex + 1);
    const characterId = rawCharacterIds.get(ephoneText(post.authorId));
    const authorType = post.authorId === "user" ? "user" : characterId ? "character" : "npc";
    const createdAt = ephoneIso(post.timestamp, now + postIndex);
    const moment = {
      id: postId,
      authorType,
      authorId: authorType === "user" ? "user" : characterId || ephoneSafeId("ephone_npc", post.authorId, postIndex + 1),
      content: ephoneText(ephoneFirst(post.publicText, post.content)),
      visibility: characters.map(item => item.id),
      likes: [],
      createdAt,
    };
    if (post.imageUrl) moment.photoUrl=post.imageUrl;
    if (post.image_prompt) moment.photoDescription = ephoneText(post.image_prompt);
    posts.push(moment);

    const commentNameToId = new Map();
    for (let commentIndex = 0; commentIndex < ephoneArray(post.comments).length; commentIndex += 1) {
      const comment = post.comments[commentIndex];
      const nameKey = ephoneNameKey(comment.commenterName);
      const commentCharacterId = namesToCharacterIds.get(nameKey);
      const commentAuthorType = commentCharacterId ? "character" : comment.commenterName === qzoneProfile.nickname ? "user" : "npc";
      const commentId = ephoneSafeId("ephone_comment", `${post.id}_${commentIndex}`, commentIndex + 1);
      const record = {
        id: commentId,
        postId,
        authorType: commentAuthorType,
        authorId: commentAuthorType === "user" ? "user" : commentCharacterId || ephoneSafeId("ephone_npc", comment.commenterName, commentIndex + 1),
        ...(commentAuthorType === "npc" ? { authorName: ephoneText(comment.commenterName || "网友") } : {}),
        content: ephoneText(comment.text),
        createdAt: ephoneIso(comment.timestamp, ephoneTime(createdAt) + commentIndex + 1),
      };
      const replyTarget = commentNameToId.get(ephoneNameKey(comment.replyTo));
      if (replyTarget) record.replyToCommentId = replyTarget;
      comments.push(record);
      commentNameToId.set(nameKey, commentId);
    }
  }


  return {characters, users:userIdentities, contacts,sessions,messages,books:worldBooks,
    bindings:bindingConfig,apis:apiConfigs, posts, comments, memories:[],stories:[],lines:[],storyGroups:[]};
}
const helpers={ Zip:Vr, gzip:qr, progress:It, kv:We,store:zt,db:Ee,module:se,portable:ephonePortableMedia,
 decode:ephoneDataUrlBytes, ephone:ephoneToFloat, images:Ys, users:Xs, cards:Js, books:Vs, chat:Qs, stories:eo, memories:no, moments:to, forum:ti, clean:Ke };
if(typeof self!=="undefined") self.onmessage=async ({data})=>{
 try{
  if(data.docx){const {word}=await import("./word.mjs?v=20");return postMessage({type:"word",value:await word(Vr,data)})}
  const {transfer}=await import("./transfer.mjs?v=22");
  const result=await transfer(data,helpers);
  if(result.buffer)postMessage(result,[result.buffer]);
  else postMessage(result);
 }catch(e){
  postMessage({type:"error", diagnostic:e.diagnostic, message:e instanceof SyntaxError?"文件解析失败，可能不完整或格式不符。":e.message||"转换失败，请检查备份。"});
 }
};
})();
