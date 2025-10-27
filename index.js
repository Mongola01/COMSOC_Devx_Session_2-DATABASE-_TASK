import { stdin, stdout } from "process";
import readline from 'readline/promises';
import { sql } from "./constants/db.js";
//import { console } from "inspector";

const rl = readline.createInterface({
    input: stdin,
    output: stdout
})

async function readVal(p){
    let res = await rl.question(p)
    return res;
}

async function showMenu(){
    const res = await readVal("1. Show available users \n2. Create a new user \n3. Delete user\n4. Edit user \n5. Search user \n6. Exit \nChoose an option: ");
    return res;
}

//USER FUNCTION

async function createUser(){
    const name = await readVal("Enter name: ");
    const username = await readVal("Enter username: ");
    const email = await readVal("Enter email: ");
    const day = Number(await readVal("Enter day in dob: "))
    const month = Number(await readVal("Enter month in dob(1 - 12): "));
    const year = Number(await readVal("Enter year in dob: "));
    const dob = new Date(year, month - 1, day + 1); //month is 0 indexed in JS Date object
    return {name, username, email, dob: dob.toDateString()}
}

//THE FUNCTION FOR EDITING A USER

async function editUser(){
    const usernameEdit = await readVal("Enter the username to be edited: ");

    // First check if user exists
    const existingUser = await sql`SELECT * FROM users WHERE username = ${usernameEdit};`;
    
    if(existingUser.length === 0){
        console.log("User not found!\n");
        return null;
    }


    console.log("Enter new details(Leave blank to retain the original for those you wish to be unchanged)");

    // USER DETAILS EDITING VARIABLES AND PROMPTS

    const newName = await readVal("Enter new name: ");
    const newUsername = await readVal("Enter new username: ");
    const newEmail = await readVal("Enter your new email: ");
    const newDay = Number(await readVal("Enter new day in dob: "));
    const newMonth = Number(await readVal("Enter new month in dob(1 - 12): "));
    const newYear = Number(await readVal("Enter your new year in dob: "));
    

    let newDob = null;

// Only update date if ALL three fields are provided
    if(newDay && newMonth && newYear){
        newDob = new Date(newYear, newMonth - 1, newDay + 1).toDateString();
    }

    return {
        usernameEdit,
        newName: newName || null,
        newUsername: newUsername || null,
        newEmail: newEmail || null,
        newDob
    };

    
}



async function main(){
let loop = true;

do{
    const option = Number(await showMenu());
try{
    switch(option){
        case 1:{
            //get all users and display
            const users = await sql`SELECT * FROM users;`;
            console.log("\nAvailable users:");

            if(users.length === 0){
                console.log("No users found.\n");
                break;
            }

            users.forEach((user, index)=>{
                console.log(`${index + 1} : ${JSON.stringify(user)}`);
            });
            console.log("\n");
            break;
        }
        case 2:{
            //create new user
            console.log("Create new user");
            const user = await createUser();
            await sql`INSERT INTO users (name, dob, username, email) VALUES(${user.name}, ${user.dob}, ${user.username}, ${user.email})`;
            console.log("User added successfully!\n")
            break;
        }
        case 3:{
            //Delete user
            console.log("Delete user");
            const username = await readVal("Enter username of user to delete: ");
            await sql`DELETE FROM users WHERE username = ${username};`;
            console.log("User successfully deleted.\n");
            break;
        }

        case 4:{
        //EDIT USER
            console.log("Edit user");
            const editData = await editUser();
    
            if(editData === null){
                // User not found
                break;
           }
    
            // Get current user data
            const currentUser = await sql`SELECT * FROM users WHERE username = ${editData.usernameEdit};`;
    
          // Use new values if provided, otherwise keep original
            const finalName = editData.newName || currentUser[0].name;
            const finalUsername = editData.newUsername || currentUser[0].username;
            const finalEmail = editData.newEmail || currentUser[0].email;
            const finalDob = editData.newDob || currentUser[0].dob;
    
            await sql`UPDATE users SET name = ${finalName}, username = ${finalUsername}, email = ${finalEmail}, dob = ${finalDob} WHERE username = ${editData.usernameEdit};`;
            console.log("User updated successfully!\n");
            break;
        }

        case 5:{
            //search for a user
            console.log("Search user");
            const username = await readVal("Enter the username of the user you'd like to search: ")
            const [userFound] = await sql `SELECT * FROM users WHERE username = ${username} LIMIT 1;`;
            
            if( userFound === undefined){
                console.log("User not found!\n");
                break;
            }

            else{
                console.log("User is found!\n");
                break;
            }
             
        }
        case 6:{
            //Exit
            loop = false;
            console.log("Exiting...\n");
            break;
        }
        
        default:{
           //Invalid option 
           console.log("Invalid option\n");
        } 
    }}
    catch(err){
        console.error("An error occured: ", err);
        console.log("\n");
    }
}while(loop)
process.exit(0)
}

await main()