"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";
import { Edit, Trash } from "lucide-react";
import {motion } from "framer-motion"; 


export default function ProfilePage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    avatar: "",
    skills: "",
  });

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search term and selected skill
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSkill) {
      filtered = filtered.filter((user) =>
        user.skills.some((skill) =>
          skill.toLowerCase().includes(selectedSkill.toLowerCase())
        )
      );
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, selectedSkill]);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter((skill) => skill);

      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          skills: skillsArray,
        }),
      });

      if (response.ok) {
        const newUser = await response.json();
        setUsers([...users, newUser]);
        setIsAddingUser(false);
        setFormData({ name: "", role: "", avatar: "", skills: "" });
      }
    } catch (error) {
      console.error("Error adding user:", error);
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter((skill) => skill);

      const response = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          skills: skillsArray,
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUsers(
          users.map((user) => (user.id === editingUser.id ? updatedUser : user))
        );
        setEditingUser(null);
        setFormData({ name: "", role: "", avatar: "", skills: "" });
      }
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        const response = await fetch(`/api/users/${userId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setUsers(users.filter((user) => user.id !== userId));
        }
      } catch (error) {
        console.error("Error deleting user:", error);
      }
    }
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      skills: user.skills.join(", "),
    });
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setIsAddingUser(false);
    setFormData({ name: "", role: "", avatar: "", skills: "" });
  };

  // Get all unique skills for filter dropdown
  const allSkills = [...new Set(users.flatMap((user) => user.skills))];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-yellow-50
 py-8">
      <div className=" mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-purple-800">
                Company Directory
              </h1>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <Link href="/">
                <Button className="border-purple-500 text-purple-500 hover:bg-purple-100" variant="outline">
                  ← Back to Home
                </Button>
              </Link>
              <Button onClick={() => setIsAddingUser(true)} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600">
                Add New User
              </Button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                id="search"
                className="mt-2 w-full px-4 py-2 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Search by name or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="sm:w-64">

              <select
                id="skill-filter"
                className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
              >
                <option value="">All Skills</option>
                {allSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Add/Edit User Form */}

        {(isAddingUser || editingUser) && (
          <motion.div
            key="user-form"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <Card className="mb-8 bg-white/80 backdrop-blur-md border border-purple-200 shadow-lg">
              <CardHeader>
                <CardTitle className="text-purple-800 text-2xl font-bold">
                  {editingUser ? "Edit User" : "Add New User"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={editingUser ? handleEditUser : handleAddUser}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                      <Label htmlFor="name" className="text-purple-700">
                        Name
                      </Label>
                      <Input
                        id="name"
                        className="mt-2 w-full px-4 py-2 border border-purple-300 rounded-lg bg-purple-50 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    {/* Role */}
                    <div>
                      <Label htmlFor="role" className="text-purple-700">
                        Role
                      </Label>
                      <Input
                        id="role"
                        className="mt-2 w-full px-4 py-2 border border-purple-300 rounded-lg bg-purple-50 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        value={formData.role}
                        onChange={(e) =>
                          setFormData({ ...formData, role: e.target.value })
                        }
                        required
                      />
                    </div>

                    {/* Avatar */}
                    <div>
                      <Label htmlFor="avatar" className="text-purple-700">
                        Avatar URL
                      </Label>
                      <Input
                        id="avatar"
                        className="mt-2 w-full px-4 py-2 border border-purple-300 rounded-lg bg-purple-50 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        value={formData.avatar}
                        onChange={(e) =>
                          setFormData({ ...formData, avatar: e.target.value })
                        }
                        placeholder="https://example.com/avatar.jpg"
                      />
                    </div>

                    {/* Skills */}
                    <div>
                      <Label htmlFor="skills" className="text-purple-700">
                        Skills (comma-separated)
                      </Label>
                      <Input
                        id="skills"
                        className="mt-2 w-full px-4 py-2 border border-purple-300 rounded-lg bg-purple-50 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        value={formData.skills}
                        onChange={(e) =>
                          setFormData({ ...formData, skills: e.target.value })
                        }
                        placeholder="React, JavaScript, CSS"
                        required
                      />
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-2 mt-6">
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600">
                      {editingUser ? "Update User" : "Add User"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-purple-500 text-purple-500 hover:bg-purple-100"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}


        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
            <Card key={user.id} className="hover:shadow-lg transition-shadow bg-white/80 backdrop-blur-md border border-gray-200">
              {/* Action icons (top right) */}
              <div className="absolute top-3 right-3 flex gap-2">
                <button
                  onClick={() => startEdit(user)}
                  className="p-2 rounded-full bg-gray-100 hover:bg-blue-100 text-blue-600 transition"
                  title="Edit"
                >
                  <Edit className="size-4" />
                </button>
                <button
                  onClick={() => handleDeleteUser(user.id)}
                  className="p-2 rounded-full bg-gray-100 hover:bg-red-100 text-red-600 transition"
                  title="Delete"
                >
                  <Trash className="size-4" />
                </button>
              </div>

              <CardHeader className="text-center">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <Image
                    src={user.avatar || "/default-avatar.png"}
                    alt={user.name}
                    fill
                    className="rounded-full object-cover ring-4 ring-blue-100 shadow-md"
                  />
                </div>
                <CardTitle className="text-xl">{user.name}</CardTitle>
                <p className="text-indigo-600">{user.role}</p>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 shadow-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            </motion.div>
          ))}

        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {users.length === 0
                ? "No users found. Add some users to get started!"
                : "No users match your search criteria."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


