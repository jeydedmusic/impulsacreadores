using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Threading;

namespace ImpulsaCreadoresLauncher
{
    class Program
    {
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".css", "text/css; charset=utf-8" },
            { ".js", "application/javascript; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".webmanifest", "application/manifest+json; charset=utf-8" },
            { ".txt", "text/plain; charset=utf-8" },
            { ".svg", "image/svg+xml" },
            { ".png", "image/png" },
            { ".jpg", "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".webp", "image/webp" },
            { ".ico", "image/x-icon" }
        };

        static int FindAvailablePort(int startPort)
        {
            for (int port = startPort; port < startPort + 50; port++)
            {
                TcpListener probe = null;
                try
                {
                    probe = new TcpListener(IPAddress.Loopback, port);
                    probe.Start();
                    return port;
                }
                catch
                {
                    // Puerto ocupado, probar siguiente
                }
                finally
                {
                    if (probe != null) probe.Stop();
                }
            }
            return startPort;
        }

        static byte[] ReadEmbeddedResource(string fileName)
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream stream = asm.GetManifestResourceStream(fileName))
            {
                if (stream == null) return null;
                using (MemoryStream ms = new MemoryStream())
                {
                    stream.CopyTo(ms);
                    return ms.ToArray();
                }
            }
        }

        static void HandleRequest(HttpListenerContext ctx, string rootDir, bool useDisk)
        {
            try
            {
                string rawPath = ctx.Request.Url.AbsolutePath;
                if (string.IsNullOrEmpty(rawPath) || rawPath == "/")
                {
                    rawPath = "/index.html";
                }

                string cleanName = Uri.UnescapeDataString(rawPath.TrimStart('/'));
                byte[] bytes = null;
                string ext = Path.GetExtension(cleanName);

                if (useDisk)
                {
                    string relative = cleanName.Replace('/', Path.DirectorySeparatorChar);
                    string candidate = Path.GetFullPath(Path.Combine(rootDir, relative));
                    if (candidate.StartsWith(rootDir, StringComparison.OrdinalIgnoreCase) && File.Exists(candidate))
                    {
                        bytes = File.ReadAllBytes(candidate);
                    }
                }

                if (bytes == null)
                {
                    bytes = ReadEmbeddedResource(cleanName.Replace('/', '.'));
                }

                if (bytes == null)
                {
                    ctx.Response.StatusCode = 404;
                    ctx.Response.Close();
                    return;
                }

                string mime;
                if (!MimeTypes.TryGetValue(ext, out mime))
                {
                    mime = "application/octet-stream";
                }

                ctx.Response.StatusCode = 200;
                ctx.Response.ContentType = mime;
                ctx.Response.ContentLength64 = bytes.Length;
                ctx.Response.OutputStream.Write(bytes, 0, bytes.Length);
                ctx.Response.Close();
            }
            catch
            {
                try { ctx.Response.Abort(); } catch { }
            }
        }

        static void Main(string[] args)
        {
            string rootDir = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory);
            bool useDisk = File.Exists(Path.Combine(rootDir, "index.html"));

            int port = FindAvailablePort(4185);
            string url = "http://127.0.0.1:" + port + "/";

            HttpListener listener = new HttpListener();
            listener.Prefixes.Add(url);
            listener.Start();

            Console.Title = "ImpulsaCreadores (@JeydedMusic)";
            Console.WriteLine("==================================================");
            Console.WriteLine("  ImpulsaCreadores - Ejecutable Web Activo");
            Console.WriteLine("  Modo: " + (useDisk ? "Carpeta local" : "Autocontenido"));
            Console.WriteLine("  URL:  " + url);
            Console.WriteLine("  Deja esta ventana abierta mientras usas la web.");
            Console.WriteLine("==================================================");

            bool noBrowser = args.Length > 0 && args[0] == "--no-browser";
            if (!noBrowser)
            {
                try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch { }
            }

            while (listener.IsListening)
            {
                HttpListenerContext ctx = listener.GetContext();
                ThreadPool.QueueUserWorkItem(_ => HandleRequest(ctx, rootDir, useDisk));
            }
        }
    }
}
