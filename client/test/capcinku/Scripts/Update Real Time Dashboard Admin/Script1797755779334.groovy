import static com.kms.katalon.core.checkpoint.CheckpointFactory.findCheckpoint
import static com.kms.katalon.core.testcase.TestCaseFactory.findTestCase
import static com.kms.katalon.core.testdata.TestDataFactory.findTestData
import static com.kms.katalon.core.testobject.ObjectRepository.findTestObject
import static com.kms.katalon.core.testobject.ObjectRepository.findWindowsObject
import com.kms.katalon.core.checkpoint.Checkpoint as Checkpoint
import com.kms.katalon.core.cucumber.keyword.CucumberBuiltinKeywords as CucumberKW
import com.kms.katalon.core.llm.keyword.LlmKeywords as LLM
import com.kms.katalon.core.mobile.keyword.MobileBuiltInKeywords as Mobile
import com.kms.katalon.core.model.FailureHandling as FailureHandling
import com.kms.katalon.core.testcase.TestCase as TestCase
import com.kms.katalon.core.testdata.TestData as TestData
import com.kms.katalon.core.testng.keyword.TestNGBuiltinKeywords as TestNGKW
import com.kms.katalon.core.testobject.TestObject as TestObject
import com.kms.katalon.core.webservice.keyword.WSBuiltInKeywords as WS
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI
import com.kms.katalon.core.windows.keyword.WindowsBuiltinKeywords as Windows
import internal.GlobalVariable as GlobalVariable
import org.openqa.selenium.Keys as Keys

WebUI.openBrowser(null)

WebUI.navigateToUrl('https://capstone-project-rho-sandy.vercel.app/')

WebUI.setText(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/input_namacontoh.com'), 'karyawan@gmail.com')

WebUI.setEncryptedText(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/input_Masukkan kata sandi'), 'Ed8wonoQeo4/fTvRzDBAQw==')

WebUI.sendKeys(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/input_Masukkan kata sandi'), Keys.chord(Keys.ENTER))

WebUI.click(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/span_es matcha'))

WebUI.click(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/span_es capucino'))

WebUI.click(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/span_es konguan'))

WebUI.click(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/button_Uang Pas'))

WebUI.click(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/button_Simpan Transaksi'))

WebUI.click(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/button_Keluar'))

WebUI.setText(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/input_namacontoh.com'), 'admin@gmail.com')

WebUI.setEncryptedText(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/input_Masukkan kata sandi'), 'hUKwJTbofgPU9eVlw/CnDQ==')

WebUI.sendKeys(findTestObject('update_real_time_dashboard_admin/Page_Capcinku/input_Masukkan kata sandi'), Keys.chord(Keys.ENTER))

WebUI.closeBrowser()

