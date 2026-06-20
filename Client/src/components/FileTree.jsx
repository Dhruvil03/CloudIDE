import React, { useState } from 'react';
import './FileTree.css'

function FileTree({tree, path, activePath, setActivePath, openPaths, setOpenPaths, openFiles, setOpenFiles, activeFile, setActiveFile, onDelete }) {
    return (
        <div >
            {Object.keys(tree).map((key) => (
                <FileNode key={key}
                          path={path + "/" + key}
                          name={key}
                          node={tree[key]}

                          activePath={activePath}
                          setActivePath={setActivePath}
                          openFiles={openFiles}
                          setOpenFiles={setOpenFiles}
                          activeFile={activeFile}
                          setActiveFile={setActiveFile}
                          setOpenPaths={setOpenPaths}
                          openPaths={openPaths}
                          onDelete={onDelete} />
            ))}
        </div>
    );
}


function FileNode({ path, name, activePath, setActivePath, setOpenPaths, openPaths, node, openFiles, setOpenFiles, activeFile, setActiveFile, onDelete }) {

    const [isOpen, setIsOpen] = useState(false);
    const [hovered, setHovered] = useState(false);

    const isFolder = !(node === null)

    const toggleOpen = (event) => {
        if (!isFolder) {
            const targetElement = event.target
            const spans = targetElement.querySelectorAll("span");

            let fileName, filePath;
            if (spans.length == 0) {
                fileName = targetElement.innerText
                filePath = targetElement.parentElement.getAttribute('path')
            } else {
                fileName = spans[1].innerText
                filePath = targetElement.getAttribute('path')
            }

            if (!openFiles.includes(fileName)) {
                setOpenFiles(prev => [...prev, fileName])
                setOpenPaths(prev => [...prev, filePath])
            }
            setActiveFile(fileName)
            setActivePath(filePath)
        }

        setIsOpen(!isOpen);
    };

    const handleDelete = (e) => {
        e.stopPropagation();
        if (!window.confirm(`Delete "${name}"?`)) return;
        fetch(`http://localhost:3000/files/delete`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path })
        })
            .then(res => res.json())
            .then(() => onDelete && onDelete())
            .catch(err => console.error('Delete error:', err));
    };

    return (
        <div className='file'>
            <div
                onClick={toggleOpen}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                className="eachFile"
                path={path}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    {isFolder ? (
                        <span style={{ marginRight: '5px' }} path={path}>{isOpen ? '📂' : '📁'}</span>
                    ) : (
                        <span style={{ marginRight: '5px' }} path={path}>📄</span>
                    )}
                    <span>{name}</span>
                </div>
                {hovered && (
                    <span
                        onClick={handleDelete}
                        style={{ marginRight: '8px', color: '#ff5555', fontWeight: 'bold', fontSize: '14px', lineHeight: 1 }}
                        title="Delete"
                    >✕</span>
                )}
            </div>

            {isFolder && isOpen && (
                <div style={{ paddingLeft: '15px' }}>
                    <FileTree tree={node}
                              path={path}
                              activePath={activePath}
                              setActivePath={setActivePath}
                              openFiles={openFiles}
                              setOpenFiles={setOpenFiles}
                              activeFile={activeFile}
                              setActiveFile={setActiveFile}
                              setOpenPaths={setOpenPaths}
                              openPaths={openPaths}
                              onDelete={onDelete} />
                </div>
            )}
        </div>
    );
}

export default FileTree;
