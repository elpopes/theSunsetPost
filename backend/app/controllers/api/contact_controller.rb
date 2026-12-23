require "uri"

module Api
  class ContactController < ApplicationController
    INTERESTS = {
      "advertise" => %w[print website both discuss],
      "sponsorship" => %w[general print website both discuss],
      "partnerships" => %w[workshop mentorship content distribution other]
    }.freeze

    def create
      contact = permitted_contact_params
      name = contact[:name].to_s.strip
      email = contact[:email].to_s.strip
      message = contact[:message].to_s.strip
      inquiry_type = contact[:inquiry_type].presence || "contact"
      organization = contact[:organization].to_s.strip
      interest = contact[:interest].to_s
      consent = contact[:consent] == true || contact[:consent] == "true"

      unless ContactMailer::INQUIRY_TYPES.key?(inquiry_type)
        return invalid("Invalid inquiry type.")
      end

      if name.blank? || email.blank? || message.blank?
        return invalid("All required fields must be provided.")
      end
      if name.length > 160 || email.length > 254 || message.length > 15_000 || organization.length > 200
        return invalid("One or more fields exceed the length limit.")
      end
      unless email.match?(URI::MailTo::EMAIL_REGEXP)
        return invalid("A valid email address is required.")
      end
      if INTERESTS.key?(inquiry_type) && !INTERESTS[inquiry_type].include?(interest)
        return invalid("Select a valid inquiry option.")
      end
      if inquiry_type == "letters-to-the-editor" && !consent
        return invalid("Permission to publish is required for letters to the editor.")
      end

      ContactMailer.contact_email(
        name, email, message, inquiry_type: inquiry_type,
        organization: INTERESTS.key?(inquiry_type) ? organization : nil,
        interest: INTERESTS.key?(inquiry_type) ? interest : nil,
        consent: inquiry_type == "letters-to-the-editor" && consent
      ).deliver_now
      render json: { success: "Message sent successfully!" }, status: :ok
    rescue ActionController::ParameterMissing
      invalid("All required fields must be provided.")
    rescue StandardError => error
      Rails.logger.error("Contact submission failed: #{error.class}")
      render json: { error: "Failed to send message." }, status: :internal_server_error
    end

    private

    def invalid(error)
      render json: { error: error }, status: :unprocessable_entity
    end

    def permitted_contact_params
      # Support older flat-payload clients as well as the explicit contact object.
      source = params[:contact] || params
      raise ActionController::ParameterMissing, :contact unless source.respond_to?(:permit)

      source.permit(:name, :email, :message, :inquiry_type, :organization, :interest, :consent)
    end
  end
end
