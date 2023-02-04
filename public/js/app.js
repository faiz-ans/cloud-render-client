let auth0Client = null;

const fetchAuthConfig = () => fetch("/auth_config.json");

const serverURL = "http://198.59.164.170:8001"; //API Server URL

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
      await auth0Client.getUser()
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

// Start VM function 
const startvm = async () => {

  const data = {
    'user_name' : "string", 
    'hardware' : {
      'cpu' : {
        'sockets' : 0,
        'cores_per_socket' : 0,
        'threads_per_core' : 0
      },
      'memory' : 0,
      'gpu' : "string",
      'disk_space' : 0
    },
    'software' : "string",
    'preferences' : {
      'language' : "string",
      'keyboard_layout' : "string"
    }
   };

  const response = await fetch( serverURL + '/device/', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  const content = await response.json();

  console.log(content);

};