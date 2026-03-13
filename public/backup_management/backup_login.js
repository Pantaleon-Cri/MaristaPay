const form = document.getElementById("backupLoginForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const id = document.getElementById("id").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";
    message.style.color = "black";

    try {

        const response = await fetch("/api/backup/login", {
            method: "POST",
            headers:{
                "Content-Type":"application/json"
            },
            body: JSON.stringify({
                id,
                password
            })
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.message);
        }

        message.textContent = "Login successful";
        message.style.color = "green";

        setTimeout(()=>{
            window.location.href = data.redirect;
        },1000);

    } catch(error){

        message.textContent = error.message;
        message.style.color = "red";

    }

});