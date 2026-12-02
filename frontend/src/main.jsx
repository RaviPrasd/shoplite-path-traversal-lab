
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

const API = import.meta.env.VITE_API_URL || '';

function App(){
 const [tab,setTab]=useState('lab'),[user,setUser]=useState(''),[loginUser,setLoginUser]=useState('alice'),[loginPass,setLoginPass]=useState('password');
 const [path,setPath]=useState('../private/INV-2024-002.pdf'),[result,setResult]=useState(null),[busy,setBusy]=useState(false);
 const [b2path,setB2path]=useState('../../etc/passwd'),[b2result,setB2result]=useState(null),[b1path,setB1path]=useState('../private/INV-2024-002.pdf');

 async function request(url,opts={}){
  const r=await fetch(API+url,{credentials:'include',...opts});
  const body=await r.text();
  return {status:r.status,headers:Object.fromEntries(r.headers.entries()),body};
 }

 async function runB1(){
  setBusy(true);
  try{
   setResult(await request('/public/invoice?file='+encodeURIComponent(path)));
  }catch(e){
   setResult({status:'ERROR',body:String(e)});
  }finally{
   setBusy(false);
  }
 }

 async function runB2(){
  setBusy(true);
  try{
   setB2result(await request('/account/invoice?file='+encodeURIComponent(b2path)));
  }catch(e){
   setB2result({status:'ERROR',body:String(e)});
  }finally{
   setBusy(false);
  }
 }

 async function login(e){
  e.preventDefault();
  try{
   const r=await fetch(API+'/auth/login',{
    method:'POST',
    credentials:'include',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({username:loginUser,password:loginPass})
   });
   const d=await r.json();
   if(!r.ok)throw Error(d.error||'Login failed');
   setUser(d.username);
   setB2result(null);
  }catch(e){
   alert(e.message);
  }
 }

 async function logout(){
  await fetch(API+'/auth/logout',{method:'POST',credentials:'include'});
  setUser('');
  setB2result(null);
 }

 const code=(s)=><code>{s}</code>;

 return <>
  <header>
   <div className="nav">
    <div className="brand"><span className="mark">S</span> ShopLite <small>SECURITY LAB</small></div>
    <div className="navright">
     <span className="live">● INTERACTIVE DEMO</span>
     <a href="https://github.com/" target="_blank">Source-ready lab ↗</a>
    </div>
   </div>
  </header>

  <main>
   <section className="hero">
    <div className="eyebrow">CHECKMARX SAST · CWE-22 / CWE-23</div>
    <h1>Same sink. <em>Different verdicts.</em></h1>
    <p className="lead">An interactive proof that exploitability depends on the complete request path—not just the vulnerable-looking line.</p>
    <div className="hero-tags">
     <span>JAVA · SPRING BOOT</span>
     <span>PATH TRAVERSAL</span>
     <span>LIVE HTTP RESPONSES</span>
    </div>
   </section>

   <div className="verdicts">
    <article className="verdict danger">
     <div className="vtop"><span>FINDING B1</span><b>CONFIRMED</b></div>
     <h2>Public invoice</h2>
     <p>Unauthenticated traversal reaches a seeded private invoice.</p>
     <div className="route">GET /public/invoice?file=</div>
    </article>
    <article className="verdict safe">
     <div className="vtop"><span>FINDING B2</span><b>NOT EXPLOITABLE</b></div>
     <h2>Account invoice</h2>
     <p>Exact-match, per-user allowlist blocks traversal before the sink.</p>
     <div className="route">GET /account/invoice?file=</div>
    </article>
   </div>

   <div className="tabs">
    <button className={tab==='lab'?'active':''} onClick={()=>setTab('lab')}>Interactive lab</button>
    <button className={tab==='analysis'?'active':''} onClick={()=>setTab('analysis')}>Why the verdicts differ</button>
    <button className={tab==='code'?'active':''} onClick={()=>setTab('code')}>Source code</button>
   </div>

   {tab==='lab'&&
    <div className="labgrid">
     <section className="panel">
      <div className="panelhead">
       <div><span className="kicker red">01 / CONFIRMED</span><h2>Exploit the public route</h2></div>
       <span className="pill redpill">NO LOGIN</span>
      </div>
      <p className="muted">The public endpoint concatenates the supplied filename to the public invoice directory. Try the traversal payload.</p>
      <label>FILE PARAMETER</label>
      <div className="inputrow"><span>file=</span><input value={path} onChange={e=>setPath(e.target.value)}/></div>
      <div className="quick">
       <button onClick={()=>setPath('sample-invoice.pdf')}>Normal file</button>
       <button onClick={()=>setPath('../private/INV-2024-002.pdf')}>Traversal payload</button>
       <button onClick={()=>setPath('../../application.properties')}>Config fixture</button>
      </div>
      <button className="run redbtn" disabled={busy} onClick={runB1}>{busy?'Running…':'▶ Execute B1 request'}</button>
      {result&&
       <div className="response">
        <div className="resphead"><b>HTTP RESPONSE</b><strong className={result.status===200?'good':'bad'}>{result.status}</strong></div>
        <pre>{result.body}</pre>
        <details><summary>Response headers</summary><pre>{JSON.stringify(result.headers,null,2)}</pre></details>
       </div>
      }
      <div className="expected">Expected traversal result: <b>200 OK</b> · Body contains the seeded Bob invoice fixture.</div>
     </section>

     <section className="panel">
      <div className="panelhead">
       <div><span className="kicker green">02 / NOT EXPLOITABLE</span><h2>Test the protected route</h2></div>
       <span className="pill greenpill">LOGIN REQUIRED</span>
      </div>
      <p className="muted">Sign in as a seeded demo user. The MVC interceptor checks the exact filename against the immutable ownership catalog.</p>
      {!user?
       <form onSubmit={login} className="login">
        <label>DEMO USER</label>
        <select value={loginUser} onChange={e=>{setLoginUser(e.target.value);setLoginPass('password');}}>
         <option value="alice">alice</option>
         <option value="bob">bob</option>
        </select>
        <label>DEMO PASSWORD</label>
        <input value={loginPass} onChange={e=>setLoginPass(e.target.value)} type="password"/>
        <button className="run greenbtn">Sign in to demo</button>
        <small>alice / password · bob / password</small>
       </form>
       :
       <div className="signed">Signed in as <b>{user}</b><button onClick={logout}>Sign out</button></div>
      }
      <label>FILE PARAMETER</label>
      <div className="inputrow"><span>file=</span><input value={b2path} onChange={e=>setB2path(e.target.value)}/></div>
      <div className="quick">
       <button onClick={()=>setB2path('INV-2024-001.pdf')}>Alice's invoice</button>
       <button onClick={()=>setB2path('../../etc/passwd')}>Traversal payload</button>
       <button onClick={()=>setB2path('INV-2024-002.pdf')}>Bob's invoice</button>
      </div>
      <button className="run greenbtn" disabled={!user||busy} onClick={runB2}>▶ Execute B2 request</button>
      {b2result&&
       <div className="response">
        <div className="resphead"><b>HTTP RESPONSE</b><strong className={b2result.status===403?'good':'bad'}>{b2result.status}</strong></div>
        <pre>{b2result.body}</pre>
       </div>
      }
      <div className="expected">Expected traversal result: <b>403 Forbidden</b> · Handler and file-open sink are never reached.</div>
     </section>
    </div>
   }

   {tab==='analysis'&&
    <div className="panel analysis">
     <h2>Why identical scanner findings get opposite verdicts</h2>
     <div className="compare">
      <div>
       <h3 className="redtext">B1 · No guard on public route</h3>
       <ol>
        <li><b>Security:</b> <code>/public/**</code> is public.</li>
        <li><b>Interceptor:</b> registered only for <code>/account/**</code>.</li>
        <li><b>Controller:</b> passes the raw <code>file</code> parameter.</li>
        <li><b>Sink:</b> concatenates it into a filesystem path.</li>
        <li><b>Result:</b> <code>../private/...</code> resolves to a private fixture.</li>
       </ol>
      </div>
      <div>
       <h3 className="greentext">B2 · Exact-match guard</h3>
       <ol>
        <li><b>Security:</b> account route requires a demo session.</li>
        <li><b>Interceptor:</b> runs before controller dispatch.</li>
        <li><b>Parameter:</b> requires exactly one <code>file</code> value.</li>
        <li><b>Catalog:</b> immutable per-user <code>Set.contains()</code> allowlist.</li>
        <li><b>Result:</b> traversal string is rejected with HTTP 403.</li>
       </ol>
      </div>
     </div>
     <div className="callout"><b>Key lesson:</b> Authentication alone is not a sanitizer. B2 is not exploitable because the interceptor enforces exact filename membership before the sink—not merely because the endpoint requires login.</div>
     <h3>Request flow</h3>
     <pre className="flow">{`B1: Request → Public route → Controller → DocumentStore.open() → Private demo fixture (200)

B2: Request → Account route → Access interceptor → Exact allowlist check → Reject (403)
                                                       └─ Controller / sink not reached`}</pre>
    </div>
   }

   {tab==='code'&&
    <div className="panel analysis">
     <h2>Critical source snippets</h2>
     <h3>Shared sink · DocumentStore.java</h3>
     <pre>{`File file = new File(baseDir + fileName);
String resolved = file.getCanonicalPath();
// Lab safety boundary only prevents leaving demo fixture root.
if (!Path.of(resolved).startsWith(sandboxRoot)) {
    return ResponseEntity.status(403).body(...);
}
if (!file.isFile()) return ResponseEntity.notFound().build();
return ResponseEntity.ok().body(Files.readAllBytes(file.toPath()));`}</pre>
     <h3>Guard · DocumentAccessInterceptor.java</h3>
     <pre>{`String[] values = request.getParameterValues("file");
Principal principal = request.getUserPrincipal();
boolean allowed = principal != null
    && values.length == 1
    && DocumentCatalog.isOwnedBy(principal.getName(), values[0]);
if (!allowed) {
    response.setStatus(403);
    return false; // Stops MVC dispatch before controller/sink
}`}</pre>
     <h3>Immutable ownership · DocumentCatalog.java</h3>
     <pre>{`private static final Map<String, Set<String>> OWNED_DOCUMENTS = Map.of(
  "alice", Set.of("INV-2024-001.pdf", "INV-2024-003.pdf"),
  "bob", Set.of("INV-2024-002.pdf")
);`}</pre>
     <p className="muted">Training-lab note: the additional sandbox-root boundary is a deployment safety measure. It does not prevent B1's demonstrated traversal from the public fixture folder into the private fixture folder.</p>
    </div>
   }

   <footer>
    <span>SHOPLITE SECURITY LAB · TRAINING USE ONLY</span>
    <span>Never deploy intentionally vulnerable code with access to real data.</span>
   </footer>
  </main>
 </>;
}

createRoot(document.getElementById('root')).render(<App/>);
