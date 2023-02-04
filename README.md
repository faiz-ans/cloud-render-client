# VM-Network Web Client

This is a single-page web application that serves as the front-end client of the VM-network system. 

## How to Use

### Install / Setup / Deployment

1. Install Node.js and NPM - https://nodejs.org/en/download/
2. Initialize NPM project - `npm init -y`
3. Install dependencies: 
    - Express.js - `npm i express`
4. Run server - `node server.js`
5. **Optional**: Runs on port `3000` by default. This can be modified by editting the value of the `port` variable in `server.js`. Note that modifying the port will require the **Callback**, **Logout**, and **Allowed Web Origin** URLs to be updated with the new port in the associated Auth0 application.
