import {existsSync,readFileSync,writeFileSync,readdirSync,cpSync} from 'node:fs';
const target=process.argv[2];
if(target==='android'){
 for(const dir of readdirSync('src-tauri/icons/android'))cpSync('src-tauri/icons/android/'+dir,'android/app/src/main/res/'+dir,{recursive:true});
 const path='android/app/build.gradle';
 writeFileSync(path,readFileSync(path,'utf8').replace(/versionCode\s+\d+/,'versionCode 901').replace(/versionName\s+"[^"]+"/,'versionName "0.9.1"'));
}else if(target==='ios'){
 const icon='src-tauri/icons/ios/AppIcon-512@2x.png';
 if(!existsSync(icon))throw Error('Missing app icon');
 cpSync(icon,'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
 const path='ios/App/App.xcodeproj/project.pbxproj';
 writeFileSync(path,readFileSync(path,'utf8').replace(/MARKETING_VERSION = [^;]+;/g,'MARKETING_VERSION = 0.9.1;').replace(/CURRENT_PROJECT_VERSION = [^;]+;/g,'CURRENT_PROJECT_VERSION = 901;'));
}else throw Error('Expected android or ios');
