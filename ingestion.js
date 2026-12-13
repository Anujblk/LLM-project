// import { PDFParse } from "pdf-parse";

// import { RecursiveCharacterTextSplitter} from "@langchain/textsplitters";

// import fs from "fs/promises"

// import { Pinecone } from '@pinecone-database/pinecone';

// import "dotenv/config"
// import { CohereEmbeddings } from "@langchain/cohere";

// const parser = new PDFParse({
//     data: await fs.readFile("./story.pdf")

// })


// // extract all the text from the pdf
// const text = (await parser.getText({pageJoiner:""})).text



// // split test


// const textSplitters = new RecursiveCharacterTextSplitter({
//     chunkSize:500,
//     chunkOverlap:100,
// })


// const chunks = await textSplitters.splitText(text);





// // initialize embedding model


// const embeddings = new CohereEmbeddings({
//     model:"embed-v5.0-fast",
//     apiKey: process.env.COHERE_API_KEY
// })



// // chunks to vectors
// const vector = await embeddings.embedDocuments(chunks)





// const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });


// const index =pc.Index({name:"cohort-rag",
//     host:"https://cohort-rag-tzee4sv.svc.aped-4627-b74a.pinecone.io"
// })



// await  index.documents.upsert({
//     documents: vector.map((vector,index)=>{
//         return{
//             _id:`${index}`,
//             embedding:vector,
//             content:chunks[index]
//         }
//     })
// })


import { PDFParse } from "pdf-parse"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { CohereEmbeddings } from "@langchain/cohere"
import { Pinecone } from '@pinecone-database/pinecone';
import "dotenv/config"
import fs from "fs/promises"


const parser = new PDFParse({
    data: await fs.readFile("./story.pdf")
})


// –––––––––––––––––––––––––– Extract all the text from pdf file –––––––––––––––––––––––––
const text = (await parser.getText({ pageJoiner: "" })).text




const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100,
});


// –––––––––––––––––––––––––– Split the text into chunks –––––––––––––––––––––––––
const chunks = await textSplitter.splitText(text);



// –––––––––––––––––––––––––– Initialize embeddings [embedding model] –––––––––––––––––––––––––

const embeddings = new CohereEmbeddings({
    model: "embed-v5.0-fast",
    apiKey: process.env.COHERE_API_KEY
})


// –––––––––––––––––––––––––– Embed the text chunks into vectors –––––––––––––––––––––––––
const vectors = await embeddings.embedDocuments(chunks)



// –––––––––––––––––––––––––– Initialize Pinecone client –––––––––––––––––––––––––
const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });


const index = pc.Index({
    name: "cohort-rag",
    host: "https://cohort-rag-tzee4sv.svc.aped-4627-b74a.pinecone.io"
});

await index.documents.upsert({
    documents: vectors.map((vector, index) => {
        return {
            _id: `chunk-${index}`,
            Embedding: vector,
            Content: chunks[ index ],
        }
    })
})