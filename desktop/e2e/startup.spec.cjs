const {test,expect,_electron:electron}=require('@playwright/test');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
test('a stalled startup profile request times out and can be retried without resetting data',async()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'traqu-startup-'));let app;
 const env={...process.env,TRAQO_DATA_DIR:path.join(folder,'data'),TRAQU_BACKUP_DIR:path.join(folder,'backup')};delete env.ELECTRON_RUN_AS_NODE;
 try{
  app=await electron.launch({executablePath:process.env.TRAQO_TEST_EXECUTABLE||require('electron'),args:[...(process.env.TRAQO_TEST_NO_SANDBOX==='1'?['--no-sandbox']:[]),...(process.env.TRAQO_TEST_EXECUTABLE?[]:[path.resolve(__dirname,'../..')])],env});
  const page=await app.firstWindow();await page.waitForURL(/127\.0\.0\.1/);
  await expect(page.getByRole('heading',{name:'Hey, what should we call you?'})).toBeVisible();
  let blocked=true;
  await page.route('**/api/profile',route=>blocked?undefined:route.continue());
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('Opening your workspace…');
  await expect(page.getByRole('heading',{name:'Couldn’t open your workspace'})).toBeVisible({timeout:20000});
  await expect(page.getByRole('heading',{name:'Your roadmaps',exact:true})).toHaveCount(0);
  blocked=false;
  await page.getByRole('button',{name:'Try again',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Hey, what should we call you?'})).toBeVisible();
 }finally{if(app)await app.close();fs.rmSync(folder,{recursive:true,force:true});}
});
