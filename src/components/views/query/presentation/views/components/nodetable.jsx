import React, { useState } from 'react';
import { formatTimerangeValue, mediaOffsetMs } from '../../../../../../js/time';

/**
 * Lists the MMFG's nodes and their child nodes with their time ranges.
 * "Seek to start" calls seekTo with the node's begin in milliseconds from the
 * start of the medium; the caller maps that onto its player or clock.
 */
function NodeTable({ data, seekTo }) {
    const [filter, setFilter] = useState("");

    function filterset(value) {
      setFilter(value.target.value.toLowerCase());
    }

    const timeCells = (node) => node.timerange == null ? (
      <>
        <td></td>
        <td></td>
        <td></td>
      </>
    ) : (
      <>
        <td>{formatTimerangeValue(node.timerange, node.timerange.begin)}</td>
        <td>{formatTimerangeValue(node.timerange, node.timerange.end)}</td>
        <td><button onClick={() => seekTo(mediaOffsetMs(data, node.timerange.begin))}>Seek to start</button></td>
      </>
    );

    return (
      <>
      <input type="text" id="myInput" onChange={filterset} placeholder="Search for names.." title="Type in a name" />
      <table>
        <thead>
          <tr>
            <th>Node</th>
            <th>Begin</th>
            <th>End</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.nodes.map((node, i) => (
            <React.Fragment key={i}>
              <tr>
                <td>{node.name}</td>
                {timeCells(node)}
              </tr>
              {node.childNodes
                .filter(subnode => filter === "" || subnode.name.toLowerCase().includes(filter))
                .map((subnode, j) => (
                  <tr key={j}>
                    <td>-{subnode.name}</td>
                    {timeCells(subnode)}
                  </tr>
                ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      </>
    );
}

export default NodeTable;
