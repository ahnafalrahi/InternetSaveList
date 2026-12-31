const newFolerBtn = document.getElementById("newFolderBtn")
const addLinkBtn = document.getElementById("addLinkBtn")

const modal = document.getElementById("modalbackdrop")
const closeBtn = document.getElementById("closeBtn")
const cancelBtn = document.getElementById("cancelBtn")
const form = document.getElementById("formview")
const saveBtn = document.getElementById("savebutton")

const foldername = document.getElementById("foldername")
const linktitle = document.getElementById("linktitle")
const linkurl = document.getElementById("linkurl")

const folderFields = document.getElementById("folderfields")
const linkfields = document.getElementById("linkfields")

const foldergrid = document.getElementById("foldergrid")
const linkview = document.getElementById("linkview")
const folderview = document.getElementById("folderview")

const linklist = document.getElementById("linklist")
const linkempty = document.getElementById("linkempty")

const searchinput = document.getElementById("searchInput")


let folders = JSON.parse(localStorage.getItem("folders")) || [];
let activefolder = null;
let modalMode = "folder"

function saveData(){
    localStorage.setItem("folders", JSON.stringify(folders));
}




function openModal(mode){
    modalMode = mode

    modal.classList.remove("hidden");
    folderFields.classList.toggle("hidden" , mode !== "folder");
    linkfields.classList.toggle("hidden",  mode !== "link")
    foldername.required = mode === "folder"
    linktitle.required = mode === "link"
    linkurl.required = mode === "link"

    saveBtn.textContent = mode === "folder" ? "create folder" : "save link"

    form.reset()
}

function closeModal(){
    modal.classList.add("hidden")
    form.reset()
}

newFolerBtn.addEventListener("click" , ()=>{
    openModal("folder")
})

addLinkBtn.addEventListener("click", ()=>{
    openModal("link");
})

closeBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

form.addEventListener("submit",(e)=>{
    e.preventDefault();
    if (modalMode === "folder"){
        const name = foldername.value.trim();
        if(!name)return;

        const exists = folders.some(folder=>
            folder.name.toLowerCase() === name.toLocaleLowerCase()
        )
        if(exists){
            alert("folder already exits")
            return
        }
        const newFolder = { id: Date.now(),
            name: name,
            links: []
        };
        folders.push(newFolder)
        saveData()
        renderfolders()
        closeModal()
    }else{
        const title = linktitle.value.trim();
        let url = linkurl.value.trim();
        if (!title || !url) return;

         if(!/^https?:\/\//i.test(url)){
            url = "https://" + url;
         }
        
        const folder = folders.find(folder =>
            folder.id === activefolder        
    )

    if(!folder) return;
    folder.links.push({
        id: Date.now(),
        title: title,
        url: url
    });

        saveData()
        renderlinks()
        closeModal()

    }
})

function renderfolders(){
    const search = searchinput.value.toLowerCase();
    foldergrid.innerHTML = ""
    const filtersFolders = folders.filter(folder =>{
        const nameMatch = folder.name.toLowerCase().includes(search);
        const linkMatch = folder.links.some(link =>
            link.title.toLowerCase().includes(search) || link.url.toLowerCase().includes(search)
        );
        return nameMatch || linkMatch
    });

    document.querySelector(".foldercount").textContent = `${filtersFolders.length} folders`

    filtersFolders.forEach(folder =>{
        const card = document.createElement("div");
        card.className = "folder-card"
        
        card.innerHTML = `
        <button class = "remove-folder" title = "delete folder">×</button>
        <h2>${escapeHTML(folder.name)}</h2>
        <p>${(folder.links.length)} links</p>
        `
        
        card.addEventListener("click", ()=>{
            activefolder = folder.id;
            folderview.classList.add("hidden");
            linkview.classList.remove("hidden")
            addLinkBtn.classList.remove("hidden")
            searchinput.value = "";
            renderlinks()
        })

        card.querySelector(".remove-folder").addEventListener("click", (e)=>{
            e.stopPropagation();

            const confrimdelete = confirm(`Delete"${folder.name}" and all its links?`)

            if(!confrimdelete) return
             folders = folders.filter(item => item.id !== folder.id);

             saveData()
            renderfolders()

        })
        foldergrid.appendChild(card)
    })
}

function renderlinks(){
    const folder = folders.find(folder=>
        folder.id === activefolder
    )

    if(!folder) return;
    linklist.innerHTML = ""
    const search = searchinput.value.toLowerCase();
    const filterlinks = folder.links.filter(link =>
        link.title.toLowerCase().includes(search) || link.url.toLowerCase().includes(search)
    )

    document.querySelector(".section h1").textContent = folder.name + "."

    document.getElementById("linkcount").textContent = `${filterlinks.length} links`

    filterlinks.forEach(link =>{
        const item = document.createElement("div")
        item.className = "link-item";
        item.innerHTML = `<div class = "link-info">
        <a href = "${escapeHTML(link.url)}" target = "_blank" rel = "noopener noreferrer" >
        ${escapeHTML(link.title)}</a>
        <p> ${escapeHTML(link.url)}</p> </div>
        <button class = "remove-link">Remove</button>
        `

        item.querySelector(".remove-link").addEventListener("click",()=>{
            const confirmDelete = confirm(`remove "${link.title}"?`)
            
            if(!confirmDelete) return;
            folder.links = folder.links.filter(savedLink => savedLink.id !== link.id)
            
            
            saveData()
            renderfolders()
        })
        
        linklist.appendChild(item)
    })
}

    function escapeHTML(text){
        return String(text).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char])
    }

    document.getElementById("backBtn").addEventListener("click", ()=>{
        addLinkBtn.classList.add("hidden")
        activefolder = null;
        folderview.classList.remove("hidden");
        linkview.classList.add("hidden")
        document.querySelector(".section h1").textContent = "Your Folders";
        searchinput.value = "";
        renderfolders()
    })

    searchinput.addEventListener("input",()=>{
        if(activefolder === null){
            renderfolders();
        }else{
            renderlinks()
        }
    })


    modal.addEventListener("click", (e)=>{
        if(e.target === modal){
            closeModal()
        }
    })

    modal.classList.add("hidden")
    addLinkBtn.classList.add("hidden");
    renderfolders()





