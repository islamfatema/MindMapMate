import 'package:flutter/material.dart';

class AstraChatScreen extends StatefulWidget {
  const AstraChatScreen({super.key});

  @override
  State<AstraChatScreen> createState() => _AstraChatScreenState();
}

class _AstraChatScreenState extends State<AstraChatScreen> {
  final TextEditingController controller = TextEditingController();

  final List<Map<String, dynamic>> messages = [
    {
      "isUser": false,
      "text": "👋 Hello! I am ASTRA.\nHow can I help you today?",
    },
  ];

  void sendMessage() {
    if (controller.text.trim().isEmpty) return;

    setState(() {
      messages.add({"isUser": true, "text": controller.text});

      messages.add({
        "isUser": false,
        "text": "ASTRA received:\n${controller.text}",
      });

      controller.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),

      appBar: AppBar(
        backgroundColor: const Color(0xff0B1020),
        elevation: 0,
        title: const Text("ASTRA AI", style: TextStyle(color: Colors.white)),
      ),

      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(20),
              itemCount: messages.length,
              itemBuilder: (context, index) {
                final msg = messages[index];

                return Align(
                  alignment: msg["isUser"]
                      ? Alignment.centerRight
                      : Alignment.centerLeft,

                  child: Container(
                    margin: const EdgeInsets.only(bottom: 15),
                    padding: const EdgeInsets.all(16),
                    constraints: const BoxConstraints(maxWidth: 300),
                    decoration: BoxDecoration(
                      color: msg["isUser"]
                          ? Colors.deepPurple
                          : const Color(0xff1B2238),
                      borderRadius: BorderRadius.circular(18),
                    ),
                    child: Text(
                      msg["text"],
                      style: const TextStyle(color: Colors.white, fontSize: 16),
                    ),
                  ),
                );
              },
            ),
          ),

          Container(
            padding: const EdgeInsets.all(16),
            color: const Color(0xff161B2F),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: controller,
                    style: const TextStyle(color: Colors.white),
                    decoration: InputDecoration(
                      hintText: "Ask ASTRA...",
                      hintStyle: const TextStyle(color: Colors.white54),
                      filled: true,
                      fillColor: const Color(0xff0B1020),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(15),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),
                ),

                const SizedBox(width: 10),

                FloatingActionButton(
                  backgroundColor: Colors.deepPurple,
                  onPressed: sendMessage,
                  child: const Icon(Icons.send),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
