/**
 * Time helpers shared by the details and playback views.
 */

const pad = (value) => (value < 10 ? "0" + value : "" + value);

/** Formats a timestamp as local HH:MM:SS. */
export function formatClockTime(timestamp) {
  const date = new Date(timestamp);
  return pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds());
}

/** Milliseconds since local midnight for the given date. */
export function timeOfDayMs(date) {
  return (date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()) * 1000 + date.getMilliseconds();
}

/**
 * Begin of the "shot0" node and end of the last node, or "?" where unknown.
 */
export function getBeginEnd(data) {
  if (!data || !data.nodes || data.nodes.length === 0) return ["?", "?"];

  let begin = "?";
  let end = "?";

  if (data.nodes.length > 1) {
    try {
      for (const node of data.nodes) {
        if (node.name === "shot0") {
          begin = node.timerange.begin;
          break;
        }
      }
      end = data.nodes[data.nodes.length - 1].timerange.end;
    } catch (error) {
      console.error("Error processing time range:", error);
    }
  } else if (data.nodes[0].timerange) {
    begin = data.nodes[0].timerange.begin;
    end = data.nodes[0].timerange.end;
  }

  return [begin, end];
}

/**
 * Time range of the "shot0" node, falling back to the first node; nulls if none.
 */
export function getShotTimeRange(data) {
  if (!data || !data.nodes || data.nodes.length === 0) return [null, null];

  const shot = data.nodes.find(node => node.name === "shot0" && node.timerange);
  if (shot && shot.timerange.begin) {
    return [shot.timerange.begin, shot.timerange.end];
  }
  if (data.nodes[0].timerange) {
    return [data.nodes[0].timerange.begin, data.nodes[0].timerange.end];
  }
  return [null, null];
}

/** Formats a duration in milliseconds as m:ss, or h:mm:ss from one hour on. */
export function formatOffset(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/**
 * True if an MMFG timerange holds offsets from the start of its medium
 * (relativeTime) instead of timestamps.
 */
export function isRelative(timerange) {
  return !!timerange && timerange.relativeTime === true;
}

/** A timerange value for display: an offset as m:ss, a timestamp as local clock time. */
export function formatTimerangeValue(timerange, value) {
  return isRelative(timerange) ? formatOffset(value) : formatClockTime(value);
}

function shotTimerange(data) {
  const shot = data.nodes.find(node => node.name === "shot0" && node.timerange);
  return shot ? shot.timerange : data.nodes[0].timerange;
}

/** "begin - end" of the MMFG (see getBeginEnd), or "Unknown". */
export function formatTimeRange(data) {
  const [begin, end] = getBeginEnd(data);
  if (begin === "?" || end === "?") return "Unknown";
  const timerange = shotTimerange(data);
  return `${formatTimerangeValue(timerange, begin)} - ${formatTimerangeValue(timerange, end)}`;
}

/** Milliseconds from the start of the medium (the shot0 begin) to a timerange value. */
export function mediaOffsetMs(data, value) {
  const [shotBegin] = getShotTimeRange(data);
  return value - (shotBegin || 0);
}
