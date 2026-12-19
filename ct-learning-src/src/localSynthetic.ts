/** In-browser, geometry-only teaching phantom: no anatomical shapes, patient data, or network I/O. */
const ascii = (s: string) => new TextEncoder().encode(s);
const root = '1.2.826.0.1.3680043.10.987';
const sop = '1.2.840.10008.5.1.4.1.1.2';
function merge(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((sum, b) => sum+b.length,0));
  let offset=0;
  for(const p of parts){out.set(p,offset);offset+=p.length;}
  return out;
}
function int(value: number, size: 2 | 4) {
  const b = new Uint8Array(size);
  const v = new DataView(b.buffer);
  if(size===2) v.setUint16(0,value,true); else v.setUint32(0,value,true);
  return b;
}
function tag(group: number, id: number, vr: string, raw: string | Uint8Array) {
  let v=typeof raw==='string'?ascii(raw):raw;
  if(v.length%2) v=merge(v,new Uint8Array([vr==='UI'||vr==='OB'||vr==='OW'?0:32]));
  const long=['OB','OW'].includes(vr);
  return merge(int(group,2),int(id,2),ascii(vr),...(long?[new Uint8Array(2),int(v.length,4)]:[int(v.length,2)]),v);
}
export function geometryDemos() {
  const out:File[]=[];
  for(const series of [1,2]) for(const layer of [3,1,2]) {
    const dimension=96;
    const uid=root+'.100.'+series+'.'+layer;
    const meta=merge(tag(2,1,'OB',new Uint8Array([0,1])),tag(2,2,'UI',sop),tag(2,3,'UI',uid),tag(2,0x10,'UI','1.2.840.10008.1.2.1'),tag(2,0x12,'UI',root));
    const pix=new Uint8Array(dimension*dimension*2);
    const dv=new DataView(pix.buffer);
    for(let y=0;y<dimension;y++) for(let x=0;x<dimension;x++){
      // A geometric checkerboard and central constant rectangle, not pseudomedical anatomy.
      const zone=(Math.floor(x/12)+Math.floor(y/12))%2;
      const rectangle=x>=31&&x<65&&y>=29&&y<67;
      const value=rectangle?1394:zone?1094+layer*8:894+series*8;
      dv.setUint16(2*(y*dimension+x),value,true);
    }
    const bytes=merge(new Uint8Array(128),ascii('DICM'),tag(2,0,'UL',int(meta.length,4)),meta,
      tag(8,8,'CS','ORIGINAL\\PRIMARY\\AXIAL'),tag(8,0x16,'UI',sop),tag(8,0x18,'UI',uid),tag(8,0x60,'CS','CT'),
      tag(0x18,0x50,'DS','2.5'),tag(0x20,0xd,'UI',root+'.10'),tag(0x20,0xe,'UI',root+'.20.'+series),
      tag(0x20,0x11,'IS',series.toString()),tag(0x20,0x13,'IS',(4-layer).toString()),tag(0x20,0x32,'DS','0\\0\\'+(layer*2.5)),
      tag(0x20,0x37,'DS','1\\0\\0\\0\\1\\0'),tag(0x20,0x52,'UI',root+'.200'),
      tag(0x28,2,'US',int(1,2)),tag(0x28,4,'CS','MONOCHROME2'),tag(0x28,0x10,'US',int(dimension,2)),tag(0x28,0x11,'US',int(dimension,2)),
      ...(series===1?[tag(0x28,0x30,'DS','0.7\\0.8')]:[]),
      tag(0x28,0x100,'US',int(16,2)),tag(0x28,0x101,'US',int(12,2)),tag(0x28,0x102,'US',int(11,2)),tag(0x28,0x103,'US',int(0,2)),
      tag(0x28,0x1050,'DS','40'),tag(0x28,0x1051,'DS','600'),tag(0x28,0x1052,'DS','-1024'),tag(0x28,0x1053,'DS','1'),
      tag(0x28,0x1054,'LO',series===1?'HU':'OD'),tag(0x7fe0,0x10,'OW',pix));
    out.push(new File([bytes.buffer], 'synthetic-geometry-series-'+series+'-layer-'+layer+'.dcm',{type:'application/dicom'}));
  }
  return out;
}
