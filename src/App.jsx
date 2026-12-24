import React, { useState} from 'react';
import QueryView from './components/views/queryview';
import "font-awesome/css/font-awesome.min.css";
import "./css/styles.css";
import 'bootstrap/dist/css/bootstrap.min.css';


function App() {

  const [status, setStatus] = useState(-1); 
  const [statuslength, setStatusLength] = useState(0);

  function updateStatus(status, length){
   
    setStatus(status);
    setStatusLength(length);
  }

  return (
    <>
    <header className="navbar navbar-dark bg-primary app-bar">
      <div className="container-fluid">
        <h1 className="navbar-brand d-flex align-items-center gap-2 mb-0 fs-5">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          GMAF MMIR System
        </h1>
      </div>
    </header>
    <main className='app-container'>
      {status >= 0 && statuslength!==status ?
        <div className="progress">
        <div className="progress-bar" role="progressbar"   style={{ width: `${statuslength > 0 ? (status / statuslength) * 100 : 0}%` }} aria-valuenow={status} aria-valuemin="0" aria-valuemax={statuslength}></div>
      </div>:""
      }
      <QueryView updateStatus={updateStatus} presentationView="Browse View"/>
    </main>
    </>
  );
}

export default App;
