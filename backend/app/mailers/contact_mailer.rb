class ContactMailer < ApplicationMailer
  INQUIRY_TYPES = {
    "contact" => ["editor@sunsetpost.org", "New Contact Form Submission"],
    "advertise" => ["ads@sunsetpost.org", "New Advertising Inquiry"],
    "sponsorship" => ["sponsors@sunsetpost.org", "New Sponsorship Inquiry"],
    "partnerships" => ["partners@sunsetpost.org", "New Community Partnership Inquiry"],
    "letters-to-the-editor" => ["editor@sunsetpost.org", "New Letter to the Editor"]
  }.freeze

  INTEREST_LABELS = {
    "general" => "General support (without a placement)",
    "print" => "Print",
    "website" => "Website",
    "both" => "Print and website",
    "discuss" => "Discuss options",
    "workshop" => "Host or collaborate on a workshop",
    "mentorship" => "Student journalism or mentorship",
    "content" => "Collaborative content project",
    "distribution" => "Carry or distribute the print edition",
    "other" => "Other partnership"
  }.freeze

  def contact_email(name, email, message, inquiry_type: "contact", organization: nil, interest: nil, consent: false)
    @name = name
    @email = email
    @message = message
    @organization = organization
    @interest = INTEREST_LABELS[interest]
    @consent = consent

    # Never allow a public form request to specify an arbitrary recipient.
    recipient, subject = INQUIRY_TYPES.fetch(inquiry_type)
    mail(
      to: recipient,
      from: "editor@sunsetpost.org",
      reply_to: email,
      subject: subject
    )
  end
end
