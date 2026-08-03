import 'tool.dart';
import 'tool_type.dart';

class EmailTool extends Tool {
  const EmailTool();

  @override
  ToolType get type => ToolType.email;

  @override
  String get name => "Email";

  @override
  Future<bool> isAvailable() async {
    return true;
  }

  @override
  Future<String> execute(Map<String, dynamic> params) async {
    final to = params["to"] ?? "";
    final subject = params["subject"] ?? "";
    final body = params["body"] ?? "";

    // TODO:
    // Connect Gmail / Outlook API here.

    return """
📧 Email Ready

To: $to
Subject: $subject

$body
""";
  }
}
