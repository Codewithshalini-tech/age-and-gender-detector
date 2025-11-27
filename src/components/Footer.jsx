import React from "react";
import { FaTwitter, FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa";

export default function Footer() {
  const quickLinks = [
    { title: "Home", to: "home" },
    { title: "Features", to: "features" },
    { title: "How It Works", to: "how-it-works" },
    { title: "About", to: "about" },
  ];

  const socialLinks = [
    { icon: <FaTwitter />, label: "Twitter", href: "#" },
    { icon: <FaGithub />, label: "GitHub", href: "#" },
    { icon: <FaLinkedin />, label: "LinkedIn", href: "#" },
    { icon: <FaInstagram />, label: "Instagram", href: "#" },
  ];

  return (
    <footer className="py-12 border-t border-gray-800/50 bg-gray-950">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Face<span className="text-blue-400">Vision</span>
            </h2>
            <p className="text-gray-500 mb-4">
              AI-powered facial analysis for accurate age and gender detection.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href}
                  className="text-gray-400 hover:text-blue-400 transition-colors"
                  aria-label={link.label}
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1">
            <h4 className="text-lg font-semibold mb-4 text-gray-300">Quick Links</h4>
            <div className="flex flex-col space-y-2">
              {quickLinks.map((link) => (
                <a
                  key={link.to}
                  href={`#${link.to}`}
                  className="text-gray-500 hover:text-blue-400 transition-colors"
                >
                  {link.title}
                </a>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="md:col-span-1">
            <h4 className="text-lg font-semibold mb-4 text-gray-300">Features</h4>
            <div className="flex flex-col space-y-2">
              <span className="text-gray-500">Face Detection</span>
              <span className="text-gray-500">Age Prediction</span>
              <span className="text-gray-500">Gender Identification</span>
              <span className="text-gray-500">Privacy Focused</span>
            </div>
          </div>

          {/* Contact */}
          <div className="md:col-span-1">
            <h4 className="text-lg font-semibold mb-4 text-gray-300">Contact</h4>
            <div className="flex flex-col space-y-2 text-gray-500">
              <span>Email: info@facevision.app</span>
              <span>Support: support@facevision.app</span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800/50 text-center text-gray-500">
          <p>&copy; {new Date().getFullYear()} FaceVision. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}