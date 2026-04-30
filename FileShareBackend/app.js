var app = angular.module("FileShareApp", []);

// IMPORTANT: Uses relative paths. It works on ANY domain!
app.constant("API_URL", "/api/");
app.constant("STATIC_URL", "/StaticUploads/");

// Interceptor to inject the JWT token into all requests and handle 401
app.factory('authInterceptor', function($window, $q) {
    return {
        request: function(config) {
            var token = $window.localStorage.getItem('jwtToken');
            if (token) {
                config.headers.Authorization = 'Bearer ' + token;
            }
            return config;
        },
        responseError: function(response) {
            var isLoginEndpoint = response.config && response.config.url && response.config.url.indexOf('auth/login') !== -1;
            if ((response.status === 401 || response.status === 403) && !isLoginEndpoint) {
                $window.localStorage.removeItem('jwtToken');
                $window.localStorage.removeItem('userRole'); // legacy cleanup
                $window.localStorage.removeItem('username'); // legacy cleanup
                $window.location.replace('index.html');
            }
            return $q.reject(response);
        }
    };
});

app.config(function($httpProvider) {
    $httpProvider.interceptors.push('authInterceptor');
});

// Auth Service for login and logout
app.service('AuthService', function($http, $window, API_URL) {
    this.login = function(username, password) {
        return $http.post(API_URL + "auth/login", { username: username, password: password });
    };

    this.logout = function() {
        $window.localStorage.removeItem('jwtToken');
        $window.localStorage.removeItem('userRole'); // legacy cleanup
        $window.localStorage.removeItem('username'); // legacy cleanup
        $window.location.replace('index.html');
    };

    this.isLoggedIn = function() {
        return !!$window.localStorage.getItem('jwtToken');
    };

    this.getDecodedToken = function() {
        var token = $window.localStorage.getItem('jwtToken');
        if (!token) return null;
        try {
            var base64Url = token.split('.')[1];
            var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            var jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            return null;
        }
    };

    this.getRole = function() {
        var decoded = this.getDecodedToken();
        if (!decoded) return null;
        return decoded.role || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    };
    
    this.getUsername = function() {
        var decoded = this.getDecodedToken();
        if (!decoded) return null;
        return decoded.name || decoded.unique_name || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
    };
});

// Custom Dialog UI replacement for native alert/prompt/confirm
app.factory('Dialog', function($q) {
    function createOverlay() {
        var overlay = document.createElement('div');
        overlay.className = 'custom-dialog-overlay';
        var modal = document.createElement('div');
        modal.className = 'card shadow-lg p-4 fade-in-up custom-dialog-modal';
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        return { overlay: overlay, modal: modal };
    }

    return {
        alert: function(message) {
            return $q(function(resolve) {
                var el = createOverlay();
                el.modal.innerHTML = '<h5 class="mb-4 mt-2 text-center" style="color:var(--text-main)">' + message + '</h5><div class="text-center"><button class="btn btn-primary px-4" id="dlgAlertBtn">OK</button></div>';
                document.getElementById('dlgAlertBtn').onclick = function() { document.body.removeChild(el.overlay); resolve(); };
            });
        },
        confirm: function(message) {
            return $q(function(resolve) {
                var el = createOverlay();
                el.modal.innerHTML = '<h5 class="mb-4 mt-2 text-center" style="color:var(--text-main)">' + message + '</h5><div class="d-flex justify-content-center gap-3"><button class="btn btn-secondary px-4" id="dlgBtnCancel">Cancel</button><button class="btn btn-danger px-4" id="dlgBtnOk">Confirm</button></div>';
                document.getElementById('dlgBtnOk').onclick = function() { document.body.removeChild(el.overlay); resolve(true); };
                document.getElementById('dlgBtnCancel').onclick = function() { document.body.removeChild(el.overlay); resolve(false); };
            });
        },
        prompt: function(message, defaultText) {
            return $q(function(resolve) {
                var el = createOverlay();
                el.modal.innerHTML = '<h5 class="mb-4 mt-2 text-start" style="color:var(--text-main)">' + message + '</h5><input type="text" class="form-control mb-4" id="dlgInput" value="' + (defaultText||'') + '"><div class="d-flex justify-content-end gap-3"><button class="btn btn-secondary px-4" id="dlgBtnCancel">Cancel</button><button class="btn btn-primary px-4" id="dlgBtnOk">Save</button></div>';
                var input = document.getElementById('dlgInput');
                input.focus();
                if(input.value.length > 0) input.setSelectionRange(0, input.value.length);
                document.getElementById('dlgBtnOk').onclick = function() { document.body.removeChild(el.overlay); resolve(input.value); };
                document.getElementById('dlgBtnCancel').onclick = function() { document.body.removeChild(el.overlay); resolve(null); };
                
                input.addEventListener("keypress", function(event) {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    document.getElementById('dlgBtnOk').click();
                  }
                });
            });
        }
    };
});
