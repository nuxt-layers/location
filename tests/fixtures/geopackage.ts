import { DatabaseSync } from 'node:sqlite'
import { mkdtemp,readFile,writeFile,rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const wgs84='GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433],AUTHORITY["EPSG","4326"]]'
function pointBlob(x:number,y:number){
 const b=Buffer.alloc(29)
 b.write('GP',0,'ascii');b[2]=0;b[3]=1;b.writeInt32LE(4326,4)
 b[8]=1;b.writeUInt32LE(1,9);b.writeDoubleLE(x,13);b.writeDoubleLE(y,21)
 return b
}
export async function independentGeoPackage(){
 const directory=await mkdtemp(join(tmpdir(),'location-gpkg-')),path=join(directory,'fixture.gpkg')
 try{
  const db=new DatabaseSync(path)
  try{
   db.exec(`PRAGMA application_id=1196444487; PRAGMA user_version=10300;
CREATE TABLE gpkg_spatial_ref_sys (srs_name TEXT NOT NULL,srs_id INTEGER PRIMARY KEY,organization TEXT NOT NULL,organization_coordsys_id INTEGER NOT NULL,definition TEXT NOT NULL,description TEXT);
CREATE TABLE gpkg_contents (table_name TEXT PRIMARY KEY,data_type TEXT NOT NULL,identifier TEXT UNIQUE,description TEXT DEFAULT '',last_change DATETIME NOT NULL DEFAULT '2026-01-01T00:00:00.000Z',min_x DOUBLE,min_y DOUBLE,max_x DOUBLE,max_y DOUBLE,srs_id INTEGER REFERENCES gpkg_spatial_ref_sys(srs_id));
CREATE TABLE gpkg_geometry_columns (table_name TEXT NOT NULL,column_name TEXT NOT NULL,geometry_type_name TEXT NOT NULL,srs_id INTEGER NOT NULL,z TINYINT NOT NULL,m TINYINT NOT NULL,PRIMARY KEY(table_name,column_name),FOREIGN KEY(table_name) REFERENCES gpkg_contents(table_name),FOREIGN KEY(srs_id) REFERENCES gpkg_spatial_ref_sys(srs_id));
CREATE TABLE fixture_places (fid INTEGER PRIMARY KEY AUTOINCREMENT,geom POINT NOT NULL,name TEXT NOT NULL,type TEXT NOT NULL,source_key TEXT NOT NULL);
INSERT INTO gpkg_spatial_ref_sys VALUES ('Undefined Cartesian',-1,'NONE',-1,'undefined','undefined'),('Undefined geographic',0,'NONE',0,'undefined','undefined');
`)
   db.prepare('INSERT INTO gpkg_spatial_ref_sys VALUES (?,?,?,?,?,?)').run('WGS 84',4326,'EPSG',4326,wgs84,'WGS84')
   db.exec("INSERT INTO gpkg_contents(table_name,data_type,identifier,min_x,min_y,max_x,max_y,srs_id) VALUES ('fixture_places','features','fixture_places',1,2,1,2,4326); INSERT INTO gpkg_geometry_columns VALUES ('fixture_places','geom','POINT',4326,0,0);")
   db.prepare('INSERT INTO fixture_places(geom,name,type,source_key) VALUES (?,?,?,?)').run(pointBlob(1,2),'Independent GeoPackage fixture','site','gpkg-1')
  }finally{db.close()}
  return new Uint8Array(await readFile(path))
 }finally{await rm(directory,{recursive:true,force:true})}
}
export async function inspectGeoPackage(bytes:Uint8Array){
 const directory=await mkdtemp(join(tmpdir(),'location-gpkg-read-')),path=join(directory,'output.gpkg')
 try{
  await writeFile(path,bytes)
  const db=new DatabaseSync(path,{readOnly:true})
  try{
   const application=db.prepare('PRAGMA application_id').get() as {application_id:number}
   const contents=db.prepare("SELECT table_name,srs_id FROM gpkg_contents WHERE data_type='features'").all()
   const geometry=db.prepare('SELECT table_name,column_name,geometry_type_name,srs_id FROM gpkg_geometry_columns').all()
   return {applicationId:application.application_id,contents,geometry}
  }finally{db.close()}
 }finally{await rm(directory,{recursive:true,force:true})}
}
