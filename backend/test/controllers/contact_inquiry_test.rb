require "test_helper"

class ContactInquiryTest < ActionDispatch::IntegrationTest
  include ActionMailer::TestHelper

  def contact
    { name: "Example Reader", email: "reader@example.com", message: "Hello Sunset Post" }
  end

  test "legacy flat contact form keeps its existing recipient and subject" do
    assert_emails 1 do
      post "/api/contact", params: contact, as: :json
      assert_response :ok
    end
    message = ActionMailer::Base.deliveries.last
    assert_equal ["editor@sunsetpost.org"], message.to
    assert_equal "New Contact Form Submission", message.subject
  end

  test "new sponsorship, partnership and advertising inquiries use fixed recipients" do
    {
      "advertise" => ["ads@sunsetpost.org", "both"],
      "sponsorship" => ["sponsors@sunsetpost.org", "general"],
      "partnerships" => ["partners@sunsetpost.org", "distribution"]
    }.each do |type, (recipient, interest)|
      assert_emails 1 do
        post "/api/contact", params: { contact: contact.merge(
          inquiry_type: type, organization: "Example organization", interest: interest, to: "arbitrary@example.com"
        ) }, as: :json
        assert_response :ok
      end
      message = ActionMailer::Base.deliveries.last
      assert_equal [recipient], message.to
      assert_equal ["reader@example.com"], message.reply_to
      assert_includes message.text_part.body.decoded, "Example organization"
    end
  end

  test "letters require explicit publication permission" do
    assert_no_emails do
      post "/api/contact", params: { contact: contact.merge(inquiry_type: "letters-to-the-editor", consent: false) }, as: :json
      assert_response :unprocessable_entity
    end
    assert_emails 1 do
      post "/api/contact", params: { contact: contact.merge(inquiry_type: "letters-to-the-editor", consent: true) }, as: :json
      assert_response :ok
    end
    message = ActionMailer::Base.deliveries.last
    assert_equal ["editor@sunsetpost.org"], message.to
    assert_includes message.text_part.body.decoded, "Publication permission"
  end

  test "unknown inquiry and interest are rejected without email" do
    assert_no_emails do
      post "/api/contact", params: { contact: contact.merge(inquiry_type: "unknown") }, as: :json
      assert_response :unprocessable_entity
      post "/api/contact", params: { contact: contact.merge(inquiry_type: "partnerships", interest: "print") }, as: :json
      assert_response :unprocessable_entity
    end
  end
end
