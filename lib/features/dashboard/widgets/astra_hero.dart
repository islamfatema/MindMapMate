import 'package:flutter/material.dart';
import '../../astra/astra_chat_screen.dart';
import '../../create/create_hub_screen.dart';

class AstraHero extends StatelessWidget {
  const AstraHero({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(28),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(30),
        gradient: const LinearGradient(
          colors: [Color(0xff7C3AED), Color(0xff4338CA)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            "🤖 ASTRA AI",
            style: TextStyle(
              color: Colors.white,
              fontSize: 34,
              fontWeight: FontWeight.bold,
            ),
          ),

          const SizedBox(height: 12),

          const Text(
            "Your Personal AI Assistant",
            style: TextStyle(color: Colors.white70, fontSize: 18),
          ),

          const SizedBox(height: 25),

          Wrap(
            spacing: 12,
            runSpacing: 12,
            children: [
              // TALK
              ElevatedButton.icon(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const AstraChatScreen()),
                  );
                },
                icon: const Icon(Icons.mic),
                label: const Text("Talk"),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.white,
                  foregroundColor: Colors.deepPurple,
                ),
              ),

              // CHAT
              OutlinedButton.icon(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const AstraChatScreen()),
                  );
                },
                icon: const Icon(Icons.chat),
                label: const Text("Chat"),
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: const BorderSide(color: Colors.white),
                ),
              ),

              // CREATE
              OutlinedButton.icon(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const CreateHubScreen()),
                  );
                },
                icon: const Icon(Icons.auto_awesome),
                label: const Text("Create"),
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: const BorderSide(color: Colors.white),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
