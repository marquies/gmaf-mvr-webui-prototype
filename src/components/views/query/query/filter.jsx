import React, { useState } from 'react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function Filter(props) {
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [name, setName] = useState("");
    const [type, setType] = useState("");

    const handleNameChange = (event) => {
        const newName = event.target.value;
        setName(newName);
        props.setFilter({
            name: newName,
            fromDate,
            toDate,
            type
        });
    };

    const handleDateChange = (dateType, date) => {
        if (dateType === 'from') {
            setFromDate(date);
        } else {
            setToDate(date);
        }
        props.setFilter({
            name,
            fromDate: dateType === 'from' ? date : fromDate,
            toDate: dateType === 'to' ? date : toDate,
            type
        });
    };

    const handleTypeChange = (newType) => {
        setType(newType);
        props.setFilter({
            name,
            fromDate,
            toDate,
            type: newType
        });
    };

    return (
    <div>
        <div className="mb-2">
            <label className='form-label small mb-1' htmlFor='filter-filename'>Filter by filename</label>
            <input
                id='filter-filename'
                type="text"
                className="form-control filter-input"
                onChange={handleNameChange}
                value={name}>
            </input>
        </div>
        <div className='d-flex flex-wrap align-items-end gap-2'>
            <div className='filter-date'>
                <label className='form-label small mb-1' htmlFor='filter-from-date'>Creation Date From</label>
                <DatePicker
                    id='filter-from-date'
                    className="form-control filter-input"
                    selected={fromDate}
                    onChange={(date) => handleDateChange('from', date)}
                    maxDate={toDate} />
            </div>
            <div className='filter-date'>
                <label className='form-label small mb-1' htmlFor='filter-to-date'>Creation Date To</label>
                <DatePicker
                    id='filter-to-date'
                    className="form-control filter-input"
                    selected={toDate}
                    onChange={(date) => handleDateChange('to', date)}
                    minDate={fromDate} />
            </div>
        <div>
            <div className='form-label small mb-1' id='filter-type-label'>Filter by type</div>
            <div className="dropdown">
                <button id="filter-button" className="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-labelledby="filter-type-label filter-button">
                    {type==="" ? "No type filter" : type}
                </button>
                <ul className="dropdown-menu">
                    <li><button onClick={() => handleTypeChange("Image")} className="dropdown-item">Image</button></li>
                    <li><button onClick={() => handleTypeChange("Video")} className="dropdown-item">Video</button></li>
                    <li><button onClick={() => handleTypeChange("MVR")} className="dropdown-item">MVR</button></li> 
                    <li><button onClick={() => handleTypeChange("")} className="dropdown-item">No type filter</button></li>
                </ul>
            </div>
        </div>
        </div>
    </div>
    );
}

export default Filter;