using System;
using System.Configuration;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Web.Http;
using Microsoft.IdentityModel.Tokens;
using FileShareBackend.Models;
using MySql.Data.MySqlClient;

namespace FileShareBackend.Controllers
{
    [RoutePrefix("api/auth")]
    public class AuthController : ApiController
    {
        private string _connectionString = ConfigurationManager.ConnectionStrings["DefaultConnection"].ConnectionString;

        [HttpPost]
        [Route("login")]
        public IHttpActionResult Login([FromBody] LoginRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.Username) || string.IsNullOrEmpty(request.Password))
                return BadRequest("Invalid credentials.");

            using (var conn = new MySqlConnection(_connectionString))
            {
                conn.Open();
                var cmd = new MySqlCommand("SELECT Password, Role FROM Users WHERE Username = @username", conn);
                cmd.Parameters.AddWithValue("@username", request.Username);
                
                using (var reader = cmd.ExecuteReader())
                {
                    if (reader.Read())
                    {
                        var hash = reader["Password"].ToString();
                        var role = reader["Role"].ToString();

                        if (VerifyPassword(request.Password, hash))
                        {
                            var tokenString = GenerateJSONWebToken(request.Username, role);
                            return Ok(new { token = tokenString, role = role, username = request.Username });
                        }
                    }
                }
            }
            return Unauthorized();
        }

        private bool VerifyPassword(string password, string hash)
        {
            using (var sha256 = System.Security.Cryptography.SHA256.Create())
            {
                var bytes = System.Text.Encoding.UTF8.GetBytes(password);
                var hashBytes = sha256.ComputeHash(bytes);
                var hashedInput = BitConverter.ToString(hashBytes).Replace("-", "").ToLower();
                return hashedInput == hash;
            }
        }

        private string GenerateJSONWebToken(string username, string role)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(ConfigurationManager.AppSettings["JwtKey"]));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[] {
                new Claim(ClaimTypes.Name, username),
                new Claim(ClaimTypes.Role, role)
            };

            var token = new JwtSecurityToken(
                ConfigurationManager.AppSettings["JwtIssuer"],
                ConfigurationManager.AppSettings["JwtAudience"],
                claims,
                expires: DateTime.Now.AddMinutes(120),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
