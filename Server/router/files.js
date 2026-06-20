const express=require('express')
const fs = require('fs');
const path=require('path')
const router= express.Router()
const { exec } = require('child_process');
const {fetchS3Folder, saveToS3} =require('../AWS/aws')
// console.log(__dirname)

const dir =  __dirname.replace("/router","") + '/home/sessions/username';



function generateFileTree(directory){
    tree={}
     function buildTree(directory,currTree)
    {
        let files = fs.readdirSync(directory)
        for(const file in files)
        {
            const filepath = path.join(directory,files[file])
            // console.log(filepath)
            const stat=fs.statSync(filepath)

            if(stat.isDirectory())
            {
                currTree[files[file]]={}
                buildTree(filepath,currTree[files[file]])
            }
            else
            currTree[files[file]]=null
        }
    }
    buildTree(directory,tree)
    return tree;
}




router.get("/getallfiles",(req,res)=>{
    res.json(generateFileTree(dir))

})

router.post("/getdata",(req,res)=>{
    const filename= req.body.filename

    const filePath=path.join(dir,filename)

    fs.readFile(filePath,'utf8',(err,data)=>{
        if(err)
        {
            return res.status(500).json({ error: 'Error reading file' });
        }
        res.json({content: data});
    })
})


router.post('/create-file', (req, res) => {
    const { name } = req.body;
    
    if (!name) {
        return res.status(400).json({ message: 'File name is required' });
    }
    
    const filePath = path.join(dir, name);

    fs.writeFile(filePath, '', (err) => {
        if (err) {
            console.error('Error creating file:', err);
            return res.status(500).json({ message: 'Failed to create file' });
        }
        
        res.status(201).json({ message: 'File created successfully', filePath });
    });
});

// Endpoint to create a folder
router.post('/create-folder', (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({ message: 'Folder name is required' });
    }
    
    const folderPath = path.join(dir, name);

    fs.mkdir(folderPath, { recursive: true }, (err) => {
        if (err) {
            console.error('Error creating folder:', err);
            return res.status(500).json({ message: 'Failed to create folder' });
        }
        
        res.status(201).json({ message: 'Folder created successfully', folderPath });
    });
});

router.post('/runcode', (req, res) => {
    const { path: filePath } = req.body;

    if (!filePath) {
        return res.status(400).json({ error: 'Path is required in the request body' });
    }

    const fullPath = path.join(dir, filePath);
    const escapedPath = `"${fullPath.replace(/"/g, '\\"')}"`;
    const ext = path.extname(filePath).toLowerCase();

    const runners = {
        '.js': 'node',
        '.ts': 'npx ts-node',
        '.py': 'python3',
        '.sh': 'bash',
        '.rb': 'ruby',
        '.go': 'go run',
    };

    const runner = runners[ext];
    if (!runner) {
        return res.status(400).json({ output: `Unsupported file type: ${ext}` });
    }

    console.log(fullPath)
    console.log('Executing file:', escapedPath);

    exec(`${runner} ${escapedPath}`, (error, stdout, stderr) => {
        if (error) {
            console.error(`Execution error: ${error.message}`);
            return res.json({ output: stderr });
        }
        if (stderr) {
            console.error(`Execution stderr: ${stderr}`);
            return res.json({ output: stderr });
        }
        res.json({ output: stdout });
    });
});

router.delete('/delete', (req, res) => {
    const { path: filePath } = req.body;

    if (!filePath) {
        return res.status(400).json({ message: 'Path is required' });
    }

    const fullPath = path.join(dir, filePath);

    if (!fullPath.startsWith(dir)) {
        return res.status(403).json({ message: 'Access denied' });
    }

    try {
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fs.rmSync(fullPath, { recursive: true, force: true });
        } else {
            fs.unlinkSync(fullPath);
        }
        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete', error: error.message });
    }
});

router.post("/fetchfroms3",async(req,res)=>{
    
    // req.body.projID
    console.log(req.body.userID)
    console.log(req.body.projID)
    await fetchS3Folder(`code/${req.body.userID}/${req.body.projID}/`,`./home/sessions/username`)
    res.status(200).send("Fetched")
})



 function deleteFolderContents(folderPath) {
    const files = fs.readdirSync(folderPath);
    for (const file of files) {
        const filePath = path.join(folderPath, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            // Recursively delete subdirectories
            deleteFolderContents(filePath);
            fs.rmdirSync(filePath); // Remove empty directory
        } else {
            fs.unlinkSync(filePath); // Remove file
        }
    }
}
router.delete("/deleteallthing",async(req,res)=>{
    const folderPath=dir
    console.log(folderPath)
    // res.send(`All contents of ${folderPath} have been deleted.`);
    try {
        deleteFolderContents(folderPath);
        res.send(`All contents of ${folderPath} have been deleted.`);
    } catch (error) {
        res.status(500).send(`Error deleting contents: ${error.message}`);
    }

})

module.exports = router;
