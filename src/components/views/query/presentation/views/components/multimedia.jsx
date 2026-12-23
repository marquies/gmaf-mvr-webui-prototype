import React, { useRef} from 'react';
import ReactPlayer from 'react-player';
import NoPlugin from '../../../../../plugins/error/noplugin';
import config from '../../../../../../config/config';

const FILE_TYPES = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'],
    video: ['mp4', 'webm', 'ogg', 'mov', 'avi'],
    audio: ['mp3', 'wav', 'aac', 'flac', 'm4a', 'oga', 'opus'],
    text: ['txt', 'log', 'md', 'rtf', 'json'],
    cmmco: ['cmmco'],
};

// What a card shows for assets that have no visual preview.
const PLACEHOLDERS = {
    audio: { icon: 'fa-music', label: 'Audio' },
    cmmco: { icon: 'fa-archive', label: 'CMMCO container' },
    unknown: { icon: 'fa-file-o', label: 'File' },
};

function getExtension(fileName) {
    return fileName.includes('.') ? fileName.toLowerCase().split('.').pop() : '';
}

export function getFileType(fileName) {
    if (!fileName) return 'unknown';
    const extension = getExtension(fileName);
    const type = Object.keys(FILE_TYPES).find((t) => FILE_TYPES[t].includes(extension));
    return type || 'unknown';
}

function Multimedia(props){

const {mmco} = props;
const playerRef = useRef(null);

function canRender(){

    return mmco && mmco.generalMetadata && mmco.generalMetadata.fileName;
}

function renderPlaceholder(fileType, fileName, fileUrl) {
    const { icon, label } = PLACEHOLDERS[fileType] || PLACEHOLDERS.unknown;
    const extension = getExtension(fileName);
    return (
        <div className="media-placeholder" title={fileName}>
            <i className={`fa ${icon} fa-3x`} aria-hidden="true"></i>
            <div className="mt-2">
                {extension && <span className="badge bg-secondary me-1">{extension.toUpperCase()}</span>}
                <span className="text-muted small">{label}</span>
            </div>
            {fileType === 'unknown' && (
                <a href={fileUrl} className="btn btn-sm btn-outline-secondary mt-2" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                    <i className="fa fa-download me-1" aria-hidden="true"></i>Download
                </a>
            )}
        </div>
    );
}

function renderContent() {
    if (!canRender()) {
        return <NoPlugin />;
    }

    const fileName = mmco.generalMetadata.fileName;
    const previewUrl = `${config.baseUrl}/gmaf/preview/s/${mmco.id}`;
    const fileUrl = `${config.baseUrl}/gmaf/download/s/${mmco.id}`;
    const fileType = getFileType(fileName);

    if (fileType === 'image') {
        return <img src={previewUrl} alt={fileName || 'Image preview'} className="img-fluid" />;
    }
    else if (fileType === 'video') {
        return (
            <ReactPlayer
                ref={playerRef}
                url={fileUrl}
                controls={true}
                width="100%"
                height="100%"
                config={{
                    file: {
                        attributes: {
                            poster: previewUrl
                        }
                    }
                }}
            />
        );
    }
    else if (fileType === 'text') {
        return (
            <div className="text-preview p-2">
                <iframe
                    src={fileUrl}
                    title={fileName || 'Text preview'}
                    className="w-100 h-100 border-0"
                    style={{ minHeight: '200px' }}
                />
            </div>
        );
    }
    return renderPlaceholder(fileType, fileName, fileUrl);
}

return (
    <div className={props.view === "details" ? 'playback-multimedia-container-big border-1 border rounded-3' : 'playback-multimedia-container-small border-1 border rounded-3'}>
        {renderContent()}
    </div>
);

}

export default Multimedia;
