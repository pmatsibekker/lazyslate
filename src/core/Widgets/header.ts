
/**
 * @fileoverview Contains event handlers for items in the header menu
 */

import { compressToEncodedURIComponent } from "lz-string";
import { setStateFromJSON, stateToJSON } from "../Proof/jsonIO";
import { drawState } from "../Canvas/proofCanvas";

/**
 * Downloads A file to the users computer with the given filename and file contents.
 * Taken from https://stackoverflow.com/a/45831280/6342516.
 * @param filename the name of the file to download
 * @param contents the contents of the download file
 */
function download(filename : string, fileContents : string) : void {
    let element : HTMLAnchorElement = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(fileContents));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

/**
 * Downloads the current proof as a .json lazyslate proof file
 */
export function onDownloadButtonPress() : void{
    const fileContents : string = stateToJSON();
    const fileName : string = new Date().getTime()+".json";
    download(fileName, fileContents);
}

/**
 * Creates a compressed link to a lazyslate proof using a URL param
 */
export function onGetLinkButtonPress() : void{
    const fileContents = stateToJSON();
    const compressedFileContents = compressToEncodedURIComponent(fileContents);
    const URIEncodedCompressedFileContents = compressedFileContents.replaceAll("-", "%2D");
    const lazyslateHost = window.location.href.split("?")[0];
    const url = lazyslateHost + "?proof=" + URIEncodedCompressedFileContents;
    navigator.clipboard.writeText(url);
}

/**
 * Uses a provided lazyslate proof file to build a proof graph
 */
export function onProofFileUpload() : void{
    const fileInput = <HTMLInputElement>document.getElementById('proof-file-input');
    const file : File = fileInput.files[0];
    if(file == null){
        return;
    }
    let reader : FileReader = new FileReader();
    reader.addEventListener("load", ()=>{
        try{
            setStateFromJSON(reader.result.toString());
            drawState();
        }catch(error){
            console.error("Failed to load proof file:", error);
            alert("Could not load proof file. Make sure it is a valid Lazyslate JSON export.");
        }finally{
            fileInput.value = "";
        }
    }, false);
    reader.addEventListener("error", ()=>{
        console.error("Failed to read proof file.");
        alert("Could not read the selected proof file.");
        fileInput.value = "";
    }, false);
    reader.readAsText(file);
}

//global export event handlers
window["onDownloadButtonPress"] = onDownloadButtonPress;
window["onGetLinkButtonPress"] = onGetLinkButtonPress;
window["onProofFileUpload"] = onProofFileUpload;
