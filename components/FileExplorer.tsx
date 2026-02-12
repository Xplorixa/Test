import React from 'react';
import { ProjectFile } from '../types';
import { Folder, FileCode, FileJson, FileText, ChevronRight, ChevronDown, File } from 'lucide-react';

interface FileExplorerProps {
  files: ProjectFile[];
  selectedFile: ProjectFile | null;
  onSelectFile: (file: ProjectFile) => void;
  projectName: string;
}

// Helper to organize files into a tree structure
interface TreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: Record<string, TreeNode>;
  fileData?: ProjectFile;
}

const buildFileTree = (files: ProjectFile[]): Record<string, TreeNode> => {
  const root: Record<string, TreeNode> = {};

  files.forEach(file => {
    const parts = file.path.split('/');
    let currentLevel = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const path = parts.slice(0, index + 1).join('/');

      if (!currentLevel[part]) {
        currentLevel[part] = {
          name: part,
          path,
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : {},
          fileData: isFile ? file : undefined
        };
      }
      
      if (!isFile && currentLevel[part].children) {
        currentLevel = currentLevel[part].children!;
      }
    });
  });

  return root;
};

const FileIcon = ({ name }: { name: string }) => {
  if (name.endsWith('.py')) return <FileCode size={16} className="text-blue-400" />;
  if (name.endsWith('.json')) return <FileJson size={16} className="text-yellow-400" />;
  if (name.endsWith('.md')) return <FileText size={16} className="text-gray-400" />;
  if (name.endsWith('.txt')) return <FileText size={16} className="text-gray-400" />;
  return <File size={16} className="text-gray-500" />;
};

const TreeItem = ({ 
  node, 
  depth, 
  selectedFile, 
  onSelect 
}: { 
  node: TreeNode; 
  depth: number; 
  selectedFile: ProjectFile | null;
  onSelect: (file: ProjectFile) => void;
}) => {
  const [isOpen, setIsOpen] = React.useState(true);
  
  const isSelected = node.type === 'file' && selectedFile?.path === node.fileData?.path;

  const handleClick = () => {
    if (node.type === 'folder') {
      setIsOpen(!isOpen);
    } else if (node.fileData) {
      onSelect(node.fileData);
    }
  };

  return (
    <div>
      <div 
        className={`
          flex items-center py-1 px-2 cursor-pointer select-none text-sm transition-colors
          ${isSelected ? 'bg-blue-900/40 text-blue-200' : 'text-gray-300 hover:bg-gray-800'}
        `}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleClick}
      >
        <span className="mr-1.5 opacity-70">
          {node.type === 'folder' ? (
            isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : (
             <span className="w-3.5 inline-block" /> 
          )}
        </span>
        
        <span className="mr-2">
          {node.type === 'folder' ? (
            <Folder size={16} className="text-indigo-400" />
          ) : (
            <FileIcon name={node.name} />
          )}
        </span>
        <span className="truncate">{node.name}</span>
      </div>

      {node.type === 'folder' && isOpen && node.children && (
        <div>
          {Object.values(node.children)
            .sort((a, b) => {
              // Folders first, then files
              if (a.type === b.type) return a.name.localeCompare(b.name);
              return a.type === 'folder' ? -1 : 1;
            })
            .map((child) => (
            <TreeItem 
              key={child.path} 
              node={child} 
              depth={depth + 1} 
              selectedFile={selectedFile} 
              onSelect={onSelect} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const FileExplorer: React.FC<FileExplorerProps> = ({ files, selectedFile, onSelectFile, projectName }) => {
  const tree = React.useMemo(() => buildFileTree(files), [files]);

  return (
    <div className="flex flex-col h-full bg-gray-950 border-r border-gray-800">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Project Explorer</h2>
        <h3 className="text-lg font-bold text-white truncate mt-1">{projectName}</h3>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {Object.values(tree)
          .sort((a, b) => {
              if (a.type === b.type) return a.name.localeCompare(b.name);
              return a.type === 'folder' ? -1 : 1;
          })
          .map((node) => (
          <TreeItem 
            key={node.path} 
            node={node} 
            depth={0} 
            selectedFile={selectedFile} 
            onSelect={onSelectFile} 
          />
        ))}
      </div>
    </div>
  );
};