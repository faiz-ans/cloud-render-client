let auth0Client = null;

const fetchAuthConfig = () => fetch("/auth_config.json");

//API Server URL
const serverURL = "http://198.59.164.170:8001"; 

// Configures the Auth0 client
const configureClient = async () => {
    const response = await fetchAuthConfig();
    const config = await response.json();
  
    auth0Client = await auth0.createAuth0Client({
      domain: config.domain,
      clientId: config.clientId
    });
};

// Initialize the application
window.onload = async () => {

  //Configure Auth0 client
  await configureClient();

  // Update the UI state
  updateUI();

  const isAuthenticated = await auth0Client.isAuthenticated();

  // If user is authenticated
  if (isAuthenticated) {

      // Show gated content
      return;
  }

  // Check for the code and state parameters
  const query = window.location.search;

  //If user has initated a login attempt
  if (query.includes("code=") && query.includes("state=")) {

      // Process the login state
      await auth0Client.handleRedirectCallback();
      
      // Update the UI state
      updateUI();

      // Use replaceState to redirect the user away and remove the querystring parameters
      window.history.replaceState({}, document.title, "/");
  }
};

// Updates the UI
const updateUI = async () => {
  const isAuthenticated = await auth0Client.isAuthenticated();

  // If user is authenticated, disable login button, otherwise disable logout button
  document.getElementById("btn-logout").disabled = !isAuthenticated;
  document.getElementById("btn-login").disabled = isAuthenticated;

  // If user is authenticated
  if (isAuthenticated) {

      // Show gated content (remove it from the "hidden" class)
      document.getElementById("gated-content").classList.remove("hidden");

      // Insert user token to HTML element
      document.getElementById(
      "ipt-access-token"
      ).innerHTML = await auth0Client.getTokenSilently();

      // Insert user profile to HTML element
      document.getElementById("ipt-user-profile").textContent = JSON.stringify(
      await auth0Client.getUser(), null, 2
      );

  } 
  //If user is not authenticated
  else {

      // Hide gated content (add it to the "hidden" class)
      document.getElementById("gated-content").classList.add("hidden");
  }
};

// Login function
const login = async () => {
  await auth0Client.loginWithRedirect({
    authorizationParams: {

      //Redirect to the same page, after logging into the client
      redirect_uri: window.location.origin
    }
  });
};

// Logout function
const logout = () => {
  auth0Client.logout({
    logoutParams: {

      //Return to the same page, now logged out of the client
      returnTo: window.location.origin
    }
  });
};

let selectedHostDevices = [];
let selectedSoftware = new Set();

const addHostDeviceSelection = () => {
  const hostDeviceSelect = document.getElementById("hostdevice");
  const selectedOption = hostDeviceSelect.options[hostDeviceSelect.selectedIndex];

  selectedHostDevices.push(selectedOption.value);
  updateSelectedHostDevices();
  updateRemoveHostDeviceButton();
  showSelectedHostDevicesSection();
};

const removeHostDeviceSelection = () => {
  const hostDeviceSelect = document.getElementById("hostdevice");
  const selectedOption = hostDeviceSelect.options[hostDeviceSelect.selectedIndex];

  const index = selectedHostDevices.indexOf(selectedOption.value);
  if (index !== -1) {
    selectedHostDevices.splice(index, 1);
    updateSelectedHostDevices();
    updateRemoveHostDeviceButton();
    showSelectedHostDevicesSection();
  }
};

const addSoftwareSelection = () => {
  const softwareSelect = document.getElementById("software");
  const selectedOption = softwareSelect.options[softwareSelect.selectedIndex];

  selectedSoftware.add(selectedOption.value);
  updateSelectedSoftware();
  updateAddSoftwareButton();
  updateRemoveSoftwareButton();
  showSelectedSoftwareSection();
};

const removeSoftwareSelection = () => {
  const softwareSelect = document.getElementById("software");
  const selectedOption = softwareSelect.options[softwareSelect.selectedIndex];

  selectedSoftware.delete(selectedOption.value);
  updateSelectedSoftware();
  updateAddSoftwareButton();
  updateRemoveSoftwareButton();
  showSelectedSoftwareSection();
};

const updateSelectedHostDevices = () => {
  const selectedHostDevicesContainer = document.getElementById("selectedHostDevices");
  selectedHostDevicesContainer.innerHTML = "";

  selectedHostDevices.forEach(hostdevice => {
    const li = document.createElement("li");
    li.textContent = hostdevice;
    selectedHostDevicesContainer.appendChild(li);
  });
};

const updateSelectedSoftware = () => {
  const selectedSoftwareContainer = document.getElementById("selectedSoftware");
  selectedSoftwareContainer.innerHTML = "";

  selectedSoftware.forEach(software => {
    const li = document.createElement("li");
    li.textContent = software;
    selectedSoftwareContainer.appendChild(li);
  });
};

const updateRemoveHostDeviceButton = () => {
  const hostDeviceSelect = document.getElementById("hostdevice");
  const selectedOption = hostDeviceSelect.options[hostDeviceSelect.selectedIndex];
  const removeHostDeviceButton = document.getElementById("removeHostDeviceButton");
  removeHostDeviceButton.disabled = !selectedOption || !selectedHostDevices.includes(selectedOption.value);
};

const updateAddSoftwareButton = () => {
  const softwareSelect = document.getElementById("software");
  const selectedOption = softwareSelect.options[softwareSelect.selectedIndex];
  const addSoftwareButton = document.getElementById("addSoftwareButton");
  addSoftwareButton.disabled = selectedOption && selectedSoftware.has(selectedOption.value);
};

const updateRemoveSoftwareButton = () => {
  const softwareSelect = document.getElementById("software");
  const selectedOption = softwareSelect.options[softwareSelect.selectedIndex];
  const removeSoftwareButton = document.getElementById("removeSoftwareButton");
  removeSoftwareButton.disabled = !selectedOption || !selectedSoftware.has(selectedOption.value);
};

const showSelectedHostDevicesSection = () => {
  const selectedHostDevicesSection = document.getElementById("selectedHostDevicesSection");
  selectedHostDevicesSection.style.display = selectedHostDevices.length > 0 ? "block" : "none";
};

const showSelectedSoftwareSection = () => {
  const selectedSoftwareSection = document.getElementById("selectedSoftwareSection");
  selectedSoftwareSection.style.display = selectedSoftware.size > 0 ? "block" : "none";
};

document.addEventListener("DOMContentLoaded", () => {
  const configForm = document.getElementById("config-form");
  if(localStorage.getItem('sockets')) { configForm.elements.sockets.value = localStorage.getItem('sockets') };
  if(localStorage.getItem('cores')) { configForm.elements.cores.value = localStorage.getItem('cores') };
  if(localStorage.getItem('threads')) { configForm.elements.threads.value = localStorage.getItem('threads') };
  if(localStorage.getItem('frequency')) { configForm.elements.frequency.value = localStorage.getItem('frequency') };
  if(localStorage.getItem('memory')) { configForm.elements.memory.value = localStorage.getItem('memory') };
  if(localStorage.getItem('storage')) { configForm.elements.storage.value = localStorage.getItem('storage') };
  if(localStorage.getItem('language')) { configForm.elements.language.value = localStorage.getItem('language') };
  if(localStorage.getItem('keyboard')) { configForm.elements.keyboard.value = localStorage.getItem('keyboard') };
  if(localStorage.getItem('hostdevice')) { 
    selectedHostDevices = JSON.parse(localStorage.getItem('hostdevice'));
    updateSelectedHostDevices();
    showSelectedHostDevicesSection();
  };
  if(localStorage.getItem('software')) { 
    selectedSoftware = new Set(JSON.parse(localStorage.getItem('software')));
    updateSelectedSoftware();
    showSelectedSoftwareSection();
  };

  updateRemoveHostDeviceButton();
  updateAddSoftwareButton();
  updateRemoveSoftwareButton();
});

document.getElementById("config-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  localStorage.setItem('sockets', event.target.elements.sockets.value);
  localStorage.setItem('cores', event.target.elements.cores.value);
  localStorage.setItem('threads', event.target.elements.threads.value);
  localStorage.setItem('frequency', event.target.elements.frequency.value);
  localStorage.setItem('memory', event.target.elements.memory.value);
  localStorage.setItem('storage', event.target.elements.storage.value);
  localStorage.setItem('hostdevice', JSON.stringify(selectedHostDevices));
  localStorage.setItem('software', JSON.stringify(Array.from(selectedSoftware)));
  localStorage.setItem('language', event.target.elements.language.value);
  localStorage.setItem('keyboard', event.target.elements.keyboard.value);

  const jsonData = {
    cpu: {
      sockets: parseInt(event.target.elements.sockets.value),
      cores: parseInt(event.target.elements.cores.value),
      threads: parseInt(event.target.elements.threads.value),
      frequency: parseFloat(event.target.elements.frequency.value)
    },
    memory: parseFloat(event.target.elements.memory.value),
    hostdevices: selectedHostDevices,
    config: Array.from(selectedSoftware)[0]
  };

  document.getElementById('form-data').parentElement.style.display = 'block';
  document.getElementById('server-response').parentElement.style.display = 'block';
  document.getElementById('form-data').textContent = JSON.stringify(jsonData, null, 2);
  
  try {
    const response = await fetch( serverURL + '/domain/i/', {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(jsonData)
    });

    if (response.ok) {
      console.log("Form submitted successfully");
      const data = await response.json();

      document.getElementById('server-response').innerHTML = JSON.stringify(data, null, 2); 
    } else {
      console.log("Form submission failed");
    }
  } catch (error) {
    console.log("An error occurred:", error);
  }
});