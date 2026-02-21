import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, LoadingController, NavController } from '@ionic/angular';
import { User } from 'src/app/Models/User';
import { InscriptionService } from 'src/app/Services/inscription.service';
import * as bcrypt from 'bcryptjs';
import { TypeCompteService } from 'src/app/Services/type-compte.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;
  isLoading = false;
  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private userService: InscriptionService,
    private navCtrl: NavController,
    private typeCompteService: TypeCompteService
  ) { }

  ngOnInit() {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onLogin() {
    if (!this.loginForm.valid) {
      await this.presentAlert('Formulaire invalide', 'Veuillez remplir tous les champs correctement');
      return;
    }

    this.isLoading = true;

    const loading = await this.loadingController.create({
      message: 'Connexion en cours...',
      spinner: 'circles',
      cssClass: 'controller-loading'
    });

    await loading.present();

    try {
      const { email, password } = this.loginForm.value;

      const user = await this.getUserByEmail(email);

      if (!user) {
        await loading.dismiss();
        this.isLoading = false;
        await this.presentAlert("Message", 'Email ou mot de passe incorrect');
        return;
      }

      const isPasswordValid = await this.verifyPassword(user.Password ?? "", password);

      if (!isPasswordValid) {
        await loading.dismiss();
        this.isLoading = false;
        await this.presentAlert("Message", 'Email ou mot de passe incorrect6');
        return;
      }

      user.Statut = true;
      const updateSuccess = await this.userService.updateUser(user);

      await loading.dismiss();
      this.isLoading = false;

      if (updateSuccess) {
        const typeCompte = await this.getTypeCompte(user.Id);

        if (typeCompte && typeCompte.Code == "PAS") {
          this.navCtrl.navigateForward(['/user-produit-tab', user.Id]);

        }
        else {
          this.navCtrl.navigateForward(['/offre', user.Id]);

        }

      } else {
        await this.presentAlert("Message", 'Une erreur est survenue. Veuillez réessayer.');
        return;
      }

    } catch (error) {
      await loading.dismiss();
      await this.presentAlert('Message', 'Une erreur est survenue lors de la connexion');
      return;
    }
  }

  async presentAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }


  goToRegister() {
    this.router.navigate(['/inscription']);
  }


  goToForgotPassword() {
    const email = this.loginForm.get('email')?.value;

    if (email == null || ("" + email).trim() == "") {
      this.presentAlert("Message", "Veuillez saisir votre courrier electronique ou votre numéro de téléphone!");
      return;
    }

    const userByEmail = this.getUserByEmail(email);
    const userByTelephone = this.getUserByTelephone(email);

    if ((userByEmail == null && userByTelephone == null) || (userByEmail == undefined && userByTelephone == undefined)) {
      this.presentAlert("Message", "Aucun compte trouvé avec cet email ou numéro de téléphone!");
      return;
    }

    this.router.navigate(['/forgot-password'], {
      queryParams: { email: email || '' }
    });
  }

  private async getUserByEmail(email: string): Promise<User | undefined> {
    try {

      const user = await this.userService.findUserByEmail(email);
      if (user?.Email?.toLowerCase() === ("" + email).toLowerCase()) {

        return user;
      }

      return undefined;
    } catch (error) {
      return undefined;
    }
  }


  private async getUserByTelephone(telephone: string): Promise<User | undefined> {
    try {

      const user = await this.userService.GetUser();

      if (user?.Telephone?.toLowerCase() === ("" + telephone).toLowerCase()) {
        return user;
      }

      return undefined;
    } catch (error) {
      return undefined;
    }
  }

  private async verifyPassword(passwordHash: string, passwordToVerify: string): Promise<boolean> {
    try {

      return await bcrypt.compare(passwordToVerify, passwordHash);

    } catch (error) {
      return false;
    }
  }

  async getTypeCompte(id: number) {

    const typeComptes = await this.typeCompteService.getTypeComptes();

    if (typeComptes != undefined) {

      const typeCompte = typeComptes.find(data => data.TypeCompteId === id);

      return typeCompte;
    }
    return;

  }

}
