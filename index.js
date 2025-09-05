const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 2200;
// middleware
app.use(cors());
app.use(express.json());



// to running server in root route server
app.get('/', (req, res) => {
    res.send('Hello Tea Lovers');
})

// mongodb connection

const uri = `mongodb+srv://${process.env.BD_USER}:${process.env.DB_PASS}@cluster0.xqgbxlh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
console.log(uri)
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();
        //step 01 : send data into database 
        const teaCollection = client.db('TeaDB').collection('tea')

        // step 01 : read data by using get method
        app.get('/tea', async (req, res) => {
            // set pointer in teaCollection
            const cursor = teaCollection.find();
            const result = await cursor.toArray();
            res.send(result)
        })

        //Step 01: add tea by create method (post)
        app.post('/tea', async (req, res) => {
            // newTea from body
            const newTea = req.body;
            console.log(newTea)
            // step 2 : send data into database connection
            const result = await teaCollection.insertOne(newTea)
            res.send(result);
        })

        // delete item from backend by using delete method
        app.delete('/tea/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await teaCollection.deleteOne(query);
            res.send(result);
        })

        //step 01 : updated items from server side by put method
        app.get('/tea/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await teaCollection.findOne(query);
            res.send(result);
        })

        //step 02 : update specific one
        app.put('/tea/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const options = { upsert: true };
            const updatedTea = req.body; //received data in body
            const tea = {
                $set: {
                    name: updatedTea.name,
                    quantity: updatedTea.quantity,
                    photo: updatedTea.photo,
                    category: updatedTea.category,
                    details: updatedTea.details,
                    chef: updatedTea.chef,
                    taste: updatedTea.taste,
                    supplier: updatedTea.supplier,
                }

            }
            const result = await teaCollection.updateOne(filter, tea, options)
            res.send(result);

        })

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


//declared this to run the port 
app.listen(port, () => {
    console.log(`Tea House Server Is Running On Port : ${port}`)
})
