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
    <div className='app-container m-2'>
      {status >= 0 && statuslength!==status ?
        <div className="progress">
        <div className="progress-bar" role="progressbar"   style={{ width: `${statuslength > 0 ? (status / statuslength) * 100 : 0}%` }} aria-valuenow={status} aria-valuemin="0" aria-valuemax={statuslength}></div>
      </div>:""
      }
      <QueryView updateStatus={updateStatus} presentationView="Browse View"/>
    </div>
  );
}

export default App;
